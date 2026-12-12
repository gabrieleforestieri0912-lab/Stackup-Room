import 'dart:convert';

import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../models/models.dart';
import '../services/api_client.dart';
import '../state/room_state.dart';
import '../theme.dart';
import '../widgets/common.dart';

class CoachMode {
  const CoachMode(this.id, this.label);
  final String id;
  final String label;
}

// Stesso ordine, etichette e default della pagina web (/room/coach).
const _modes = <CoachMode>[
  CoachMode('standup', 'Standup'),
  CoachMode('planner', 'Pianificatore'),
  CoachMode('advisor', 'Consulente'),
  CoachMode('ask', 'Chiedi alla room'),
];

/// Chat con il coach AI: la risposta arriva in streaming (SSE),
/// stesso endpoint della web app.
class CoachScreen extends StatefulWidget {
  const CoachScreen({super.key});

  @override
  State<CoachScreen> createState() => _CoachScreenState();
}

class _CoachScreenState extends State<CoachScreen> {
  final _input = TextEditingController();
  final _scroll = ScrollController();
  final List<CoachTurn> _turns = [];

  String _mode = 'standup';
  String? _sessionId;
  bool _busy = false;
  bool _needConsent = false;
  bool _granting = false;

  @override
  void dispose() {
    _input.dispose();
    _scroll.dispose();
    super.dispose();
  }

  void _scrollDown() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scroll.hasClients) {
        _scroll.animateTo(
          0,
          duration: const Duration(milliseconds: 200),
          curve: Curves.easeOut,
        );
      }
    });
  }

  Future<void> _send() async {
    final text = _input.text.trim();
    if (text.isEmpty || _busy) return;
    final api = context.read<ApiClient>();
    final state = context.read<RoomState>();
    setState(() {
      _busy = true;
      _turns.add(CoachTurn(role: 'user', text: text));
      _turns.add(CoachTurn(role: 'assistant', text: ''));
    });
    _input.clear();
    _scrollDown();

    final buffer = StringBuffer();
    try {
      final res = await api.postStream('/api/room/coach', {
        'mode': _mode,
        'message': text,
        if (state.startupId != null) 'startup_id': state.startupId,
        if (_sessionId != null) 'session_id': _sessionId,
      });

      var chunkBuffer = '';
      final stream = res.stream.transform(utf8.decoder);
      await for (final chunk in stream) {
        chunkBuffer += chunk;
        while (chunkBuffer.contains('\n\n')) {
          final idx = chunkBuffer.indexOf('\n\n');
          final block = chunkBuffer.substring(0, idx);
          chunkBuffer = chunkBuffer.substring(idx + 2);
          for (final line in block.split('\n')) {
            if (!line.startsWith('data:')) continue;
            final payload = line.substring(5).trim();
            Map<String, dynamic> data;
            try {
              data = jsonDecode(payload) as Map<String, dynamic>;
            } catch (_) {
              continue;
            }
            if (data['session_id'] is String) {
              _sessionId = data['session_id'] as String?;
            } else if (data['text'] is String) {
              buffer.write(data['text'] as String);
              _setLastAssistant(buffer.toString());
            } else if (data['error'] == 'NEED_CONSENT') {
              _onNeedConsent();
            } else if (data['error'] is String) {
              buffer.write('${buffer.isEmpty ? '' : '\n'}${data['error']}');
              _setLastAssistant(buffer.toString());
            }
          }
        }
      }
      if (buffer.isEmpty && !_needConsent) {
        _setLastAssistant('Il coach non ha risposto. Riprova.');
      }
    } catch (e) {
      _setLastAssistant(e.toString());
    } finally {
      if (mounted) setState(() => _busy = false);
      _scrollDown();
    }
  }

  /// Il server richiede il consenso AI: togli il turno vuoto e mostra la card.
  void _onNeedConsent() {
    if (!mounted) return;
    setState(() {
      _needConsent = true;
      if (_turns.length >= 2) _turns.removeRange(_turns.length - 2, _turns.length);
    });
  }

  Future<void> _grantConsent() async {
    setState(() => _granting = true);
    try {
      await context.read<RoomState>().saveProfile({'ai_consent': true});
      if (mounted) setState(() => _needConsent = false);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text(e.toString())));
      }
    } finally {
      if (mounted) setState(() => _granting = false);
    }
  }

  /// Una sessione appartiene a una modalità: cambiandola si riparte da zero,
  /// altrimenti il server risponde "Modalità diversa dalla sessione".
  void _selectMode(String id) {
    if (id == _mode || _busy) return;
    setState(() {
      _mode = id;
      _sessionId = null;
      _turns.clear();
    });
  }

  void _setLastAssistant(String text) {
    if (!mounted || _turns.isEmpty) return;
    setState(() {
      _turns[_turns.length - 1] = CoachTurn(role: 'assistant', text: text);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        const Padding(
          padding: EdgeInsets.fromLTRB(16, 16, 16, 0),
          child: PageTitle('Coach'),
        ),
        // Modalità
        SizedBox(
          height: 56,
          child: ListView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            children: [
              for (final m in _modes)
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text(m.label),
                    selected: _mode == m.id,
                    onSelected: (_) => _selectMode(m.id),
                    selectedColor: const Color(0x14FFFFFF),
                    backgroundColor: Colors.transparent,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(8),
                    ),
                    labelStyle: TextStyle(
                      color: _mode == m.id ? RoomTheme.text : RoomTheme.textFaint,
                      fontSize: 13,
                      fontWeight: FontWeight.w500,
                    ),
                    side: BorderSide(
                      color: _mode == m.id
                          ? const Color(0x26FFFFFF)
                          : RoomTheme.hairline,
                    ),
                    showCheckmark: false,
                  ),
                ),
            ],
          ),
        ),
        Expanded(
          child: _needConsent
              ? _ConsentCard(busy: _granting, onAccept: _grantConsent)
              : _turns.isEmpty
              ? const EmptyState(
                  icon: Icons.auto_awesome_outlined,
                  text: 'Chiedi una decisione, una diagnosi o un piano.',
                )
              : ListView.builder(
                  controller: _scroll,
                  reverse: true,
                  padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
                  itemCount: _turns.length,
                  itemBuilder: (_, i) {
                    final t = _turns[_turns.length - 1 - i];
                    final mine = t.role == 'user';
                    return Align(
                      alignment:
                          mine ? Alignment.centerRight : Alignment.centerLeft,
                      child: Container(
                        margin: const EdgeInsets.symmetric(vertical: 4),
                        padding: const EdgeInsets.symmetric(
                            horizontal: 12, vertical: 10),
                        constraints: BoxConstraints(
                          maxWidth: MediaQuery.of(context).size.width * 0.82,
                        ),
                        decoration: BoxDecoration(
                          color: mine
                              ? RoomTheme.room.withValues(alpha: 0.12)
                              : RoomTheme.card,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(
                            color: mine
                                ? RoomTheme.room.withValues(alpha: 0.3)
                                : RoomTheme.hairline,
                          ),
                        ),
                        child: Text(
                          t.text.isEmpty && !mine ? '…' : t.text,
                          style: const TextStyle(
                            color: RoomTheme.text,
                            fontSize: 14,
                            height: 1.4,
                          ),
                        ),
                      ),
                    );
                  },
                ),
        ),
        Container(
          padding: const EdgeInsets.fromLTRB(12, 8, 12, 12),
          decoration: const BoxDecoration(
            color: RoomTheme.surface,
            border: Border(top: BorderSide(color: RoomTheme.hairline)),
          ),
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _input,
                  minLines: 1,
                  maxLines: 4,
                  style: const TextStyle(color: RoomTheme.text, fontSize: 14),
                  enabled: !_needConsent,
                  decoration: const InputDecoration(
                      hintText: 'Chiedi una decisione, una diagnosi o un piano'),
                  onSubmitted: (_) => _send(),
                ),
              ),
              const SizedBox(width: 8),
              IconButton.filled(
                onPressed: _busy || _needConsent ? null : _send,
                tooltip: 'Invia',
                style: IconButton.styleFrom(
                  backgroundColor: RoomTheme.room,
                  foregroundColor: RoomTheme.inkOnPrimary,
                  padding: const EdgeInsets.all(12),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(10),
                  ),
                ),
                icon: _busy
                    ? const SizedBox(
                        width: 16,
                        height: 16,
                        child: CircularProgressIndicator(
                            strokeWidth: 2, color: RoomTheme.inkOnPrimary),
                      )
                    : const Icon(Icons.arrow_upward, size: 18),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

/// Consenso al trattamento AI: stesso passaggio della pagina coach web.
class _ConsentCard extends StatelessWidget {
  const _ConsentCard({required this.busy, required this.onAccept});

  final bool busy;
  final VoidCallback onAccept;

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        SectionCard(
          kicker: 'Consenso AI',
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              for (final line in const [
                'Cosa viene inviato: startup attive, task aperti, standup, obiettivi e founder background.',
                'Destinatario: xkiro.com (gateway AI, modello Claude). La chiave resta sul nostro server.',
                'La community (chat, forum, annunci, eventi) non viene mai inviata.',
                'Revocabile in Impostazioni, Funzioni IA.',
              ])
                Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: Text(
                    line,
                    style: const TextStyle(color: RoomTheme.textDim, fontSize: 14, height: 1.45),
                  ),
                ),
              const SizedBox(height: 16),
              FilledButton(
                onPressed: busy ? null : onAccept,
                child: Text(busy ? 'Attivazione' : 'Ho capito, attiva il coach'),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
