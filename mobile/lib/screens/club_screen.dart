import 'dart:async';
import 'dart:ui' show ImageFilter;

import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../models/models.dart';
import '../services/api_client.dart';
import '../state/room_state.dart';
import '../theme.dart';
import '../widgets/common.dart';
import 'shell_screen.dart';

/// Tab "Room": stessa sezione di /room/community sul web.
/// Per ora Chat live e Classifiche; forum, rete ed eventi restano sul web.
///
/// Chi non è abbonato vede un'anteprima graduata, come sul web: chat
/// d'esempio sfocata con la scrittura disattivata, classifiche con cifre vere
/// e nomi già mascherati dal server, e una barra "Entra nella Room" in basso.
class ClubScreen extends StatelessWidget {
  const ClubScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final sub = context.watch<RoomState>().subscription;
    if (sub == null) {
      return const Center(child: CircularProgressIndicator(color: RoomTheme.room));
    }
    final locked = !sub.active;
    return DefaultTabController(
      length: 2,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Padding(
            padding: EdgeInsets.fromLTRB(16, 16, 16, 4),
            child: PageTitle('La Room'),
          ),
          const TabBar(
            isScrollable: true,
            tabAlignment: TabAlignment.start,
            padding: EdgeInsets.symmetric(horizontal: 4),
            tabs: [Tab(text: 'Chat'), Tab(text: 'Classifiche')],
          ),
          Expanded(
            child: TabBarView(
              children: locked
                  ? const [LockedChatTab(), RanksTab(locked: true)]
                  : const [ChatTab(), RanksTab()],
            ),
          ),
          if (locked) JoinBar(subscription: sub),
        ],
      ),
    );
  }
}

/// Barra fissa per chi non è abbonato. Niente link di pagamento dentro
/// l'app (regole degli store sui contenuti digitali): l'abbonamento si
/// attiva dal sito e qui si aggiorna lo stato.
class JoinBar extends StatefulWidget {
  const JoinBar({super.key, required this.subscription});

  final RoomSubscription subscription;

  @override
  State<JoinBar> createState() => _JoinBarState();
}

class _JoinBarState extends State<JoinBar> {
  bool _checking = false;

  Future<void> _recheck() async {
    setState(() => _checking = true);
    final state = context.read<RoomState>();
    await state.refreshSubscription();
    if (!mounted) return;
    setState(() => _checking = false);
    if (state.subscription?.active != true) {
      ScaffoldMessenger.of(context)
        ..hideCurrentSnackBar()
        ..showSnackBar(const SnackBar(content: Text('Nessun abbonamento attivo su questo account.')));
    }
  }

  @override
  Widget build(BuildContext context) {
    final issue = widget.subscription.paymentIssue;
    return Container(
      margin: const EdgeInsets.fromLTRB(12, 4, 12, 12),
      padding: const EdgeInsets.fromLTRB(14, 12, 10, 12),
      decoration: BoxDecoration(
        color: RoomTheme.card,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: RoomTheme.border),
      ),
      child: Row(
        children: [
          Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(
              color: RoomTheme.room.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: RoomTheme.room.withValues(alpha: 0.3)),
            ),
            child: const Icon(Icons.lock_outline, size: 18, color: RoomTheme.room),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  issue ? 'Pagamento non riuscito' : 'Entra nella Room',
                  style: const TextStyle(color: RoomTheme.text, fontSize: 14, fontWeight: FontWeight.w500),
                ),
                Text(
                  issue
                      ? 'Aggiorna il metodo di pagamento dal sito'
                      : "Chat e classifiche complete con l'abbonamento, che si attiva dal sito",
                  style: const TextStyle(color: RoomTheme.textFaint, fontSize: 12, height: 1.3),
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          TextButton(
            onPressed: _checking ? null : _recheck,
            child: _checking
                ? const SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(strokeWidth: 2, color: RoomTheme.room),
                  )
                : const Text('Aggiorna', style: TextStyle(color: RoomTheme.room)),
          ),
        ],
      ),
    );
  }
}

/// Contenuto d'esempio sfocato con una pillola "Solo abbonati" al centro.
/// L'anteprima è esclusa dall'accessibilità e dai tocchi.
class LockedPreview extends StatelessWidget {
  const LockedPreview({super.key, required this.caption, required this.child});

  final String caption;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Stack(
      fit: StackFit.expand,
      children: [
        ExcludeSemantics(
          child: IgnorePointer(
            child: ImageFiltered(
              imageFilter: ImageFilter.blur(sigmaX: 5, sigmaY: 5),
              child: Opacity(opacity: 0.8, child: child),
            ),
          ),
        ),
        const Positioned(
          top: 8,
          left: 16,
          child: Text("Anteprima d'esempio", style: TextStyle(color: RoomTheme.textFaint, fontSize: 11)),
        ),
        Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: Colors.black.withValues(alpha: 0.6),
                    borderRadius: BorderRadius.circular(999),
                    border: Border.all(color: RoomTheme.border),
                  ),
                  child: const Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.lock_outline, size: 14, color: RoomTheme.text),
                      SizedBox(width: 6),
                      Text('Solo abbonati', style: TextStyle(color: RoomTheme.text, fontSize: 12, fontWeight: FontWeight.w500)),
                    ],
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  caption,
                  textAlign: TextAlign.center,
                  style: const TextStyle(color: RoomTheme.textDim, fontSize: 14),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

// Messaggi d'esempio: per chi non è abbonato la chat vera non arriva mai.
final _sampleMessages = [
  ChatMessage(id: 's1', author: '@marta', body: 'Lanciato il piano annuale: 3 clienti nelle prime 24 ore', mine: false, createdAt: DateTime.utc(2026, 1, 1, 9, 12)),
  ChatMessage(id: 's2', author: '@luca', body: 'Qualcuno ha provato a mettere il prezzo in pagina subito?', mine: false, createdAt: DateTime.utc(2026, 1, 1, 9, 20)),
  ChatMessage(id: 's3', author: '@giulia', body: 'Io sì, meno iscritti ma molto più motivati', mine: false, createdAt: DateTime.utc(2026, 1, 1, 9, 24)),
  ChatMessage(id: 's4', author: '@paolo', body: 'Standup fatto, oggi chiudo la pagina di onboarding', mine: false, createdAt: DateTime.utc(2026, 1, 1, 9, 31)),
  ChatMessage(id: 's5', author: '@sara', body: 'Chi è in call alle 18 per la demo?', mine: false, createdAt: DateTime.utc(2026, 1, 1, 9, 40)),
];

class LockedChatTab extends StatelessWidget {
  const LockedChatTab({super.key});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Expanded(
          child: LockedPreview(
            caption: 'I founder della Room si scrivono qui ogni giorno',
            child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 28, 16, 8),
              children: [for (final m in _sampleMessages) _MessageBubble(m: m)],
            ),
          ),
        ),
        Container(
          padding: const EdgeInsets.fromLTRB(12, 8, 12, 4),
          child: Semantics(
            label: 'Abbonati per scrivere nella chat',
            child: Container(
              height: 48,
              padding: const EdgeInsets.symmetric(horizontal: 14),
              decoration: BoxDecoration(
                color: RoomTheme.surface,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: RoomTheme.hairline),
              ),
              child: const Row(
                children: [
                  Icon(Icons.lock_outline, size: 16, color: RoomTheme.textFaint),
                  SizedBox(width: 8),
                  Text('Abbonati per scrivere in #generale', style: TextStyle(color: RoomTheme.textFaint, fontSize: 14)),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

/// Chat live: polling ogni 5 secondi della lista intera, come il web
/// (così modifiche, cancellazioni e reazioni restano allineate).
class ChatTab extends StatefulWidget {
  const ChatTab({super.key});

  @override
  State<ChatTab> createState() => _ChatTabState();
}

class _ChatTabState extends State<ChatTab> {
  final _input = TextEditingController();
  final _scroll = ScrollController();
  List<ChatMessage> _messages = [];

  Timer? _timer;
  bool _loading = true;
  bool _sending = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _refresh();
    _timer = Timer.periodic(const Duration(seconds: 5), (_) => _refresh(silent: true));
  }

  @override
  void dispose() {
    _timer?.cancel();
    _input.dispose();
    _scroll.dispose();
    super.dispose();
  }

  Future<void> _refresh({bool silent = false}) async {
    if (_sending && silent) return;
    try {
      final api = context.read<ApiClient>();
      final j = await api.get('/api/room/chat?limit=60');
      final list = (j['messages'] as List? ?? [])
          .whereType<Map<String, dynamic>>()
          .map(ChatMessage.fromJson)
          .toList();
      if (!mounted) return;
      final grew = list.isNotEmpty &&
          (_messages.isEmpty || list.last.id != _messages.last.id);
      setState(() {
        _messages = list;
        _loading = false;
        _error = null;
      });
      if (grew) _scrollDown();
    } on ApiException catch (e) {
      if (!mounted) return;
      // 403: account senza handle o non membro. Lo diciamo, invece di
      // mostrare una chat vuota.
      setState(() {
        _loading = false;
        if (!silent || e.status == 403) _error = e.message;
      });
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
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
    if (text.isEmpty || _sending) return;
    setState(() => _sending = true);
    _input.clear();
    final api = context.read<ApiClient>();
    try {
      await api.post('/api/room/chat', {'body': text});
      // Ricarica dal server: niente doppioni e autore già risolto.
      await _refresh();
    } catch (e) {
      if (mounted) {
        showApiError(context, e);
        _input.text = text;
      }
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Expanded(
          child: _loading
              ? const Center(
                  child: CircularProgressIndicator(color: RoomTheme.room),
                )
              : _error != null && _messages.isEmpty
                  ? EmptyState(icon: Icons.lock_outline, text: _error!)
                  : _messages.isEmpty
                      ? const EmptyState(
                          icon: Icons.chat_bubble_outline,
                          text: 'Nessun messaggio negli ultimi 7 giorni.',
                        )
                      : RefreshIndicator(
                          color: RoomTheme.room,
                          onRefresh: _refresh,
                          child: ListView.builder(
                            controller: _scroll,
                            reverse: true,
                            padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
                            itemCount: _messages.length,
                            itemBuilder: (_, i) {
                              final m = _messages[_messages.length - 1 - i];
                              return _MessageBubble(m: m);
                            },
                          ),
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
                  decoration: const InputDecoration(
                    hintText: 'Scrivi alla room (usa @handle per menzionare)',
                  ),
                  onSubmitted: (_) => _send(),
                ),
              ),
              const SizedBox(width: 8),
              IconButton.filled(
                onPressed: _sending ? null : _send,
                tooltip: 'Invia',
                style: IconButton.styleFrom(
                  backgroundColor: RoomTheme.room,
                  foregroundColor: RoomTheme.inkOnTeal,
                  padding: const EdgeInsets.all(12),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(10),
                  ),
                ),
                icon: const Icon(Icons.arrow_upward, size: 18),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _MessageBubble extends StatelessWidget {
  const _MessageBubble({required this.m});

  final ChatMessage m;

  @override
  Widget build(BuildContext context) {
    final align = m.mine ? Alignment.centerRight : Alignment.centerLeft;
    final bg = m.mine ? RoomTheme.room.withValues(alpha: 0.12) : RoomTheme.card;
    final border = m.mine
        ? RoomTheme.room.withValues(alpha: 0.3)
        : RoomTheme.hairline;
    return Align(
      alignment: align,
      child: Container(
        margin: const EdgeInsets.symmetric(vertical: 4),
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        constraints: BoxConstraints(
          maxWidth: MediaQuery.of(context).size.width * 0.78,
        ),
        decoration: BoxDecoration(
          color: bg,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: border),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  m.mine ? 'Tu' : m.author,
                  style: const TextStyle(
                    color: RoomTheme.roomBright,
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                const SizedBox(width: 8),
                Text(
                  hhmm(m.createdAt.toLocal()),
                  style: const TextStyle(
                    color: RoomTheme.textGhost,
                    fontSize: 11,
                    fontFeatures: [FontFeature.tabularFigures()],
                  ),
                ),
              ],
            ),
            if (m.replyAuthor != null)
              Container(
                margin: const EdgeInsets.only(top: 4, bottom: 2),
                padding: const EdgeInsets.only(left: 8),
                decoration: const BoxDecoration(
                  border: Border(left: BorderSide(color: RoomTheme.border, width: 2)),
                ),
                child: Text(
                  '${m.replyAuthor}: ${m.replyBody ?? ''}',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(color: RoomTheme.textFaint, fontSize: 12),
                ),
              ),
            const SizedBox(height: 2),
            Text(
              m.body,
              style: const TextStyle(color: RoomTheme.text, fontSize: 14, height: 1.4),
            ),
          ],
        ),
      ),
    );
  }
}

/// Classifiche Ricavi / Punti con podio, come RanksTab.tsx sul web.
class RanksTab extends StatefulWidget {
  const RanksTab({super.key, this.locked = false});

  /// Chi non è abbonato riceve dal server righe senza identità: qui i nomi
  /// segnaposto vengono solo sfocati.
  final bool locked;

  @override
  State<RanksTab> createState() => _RanksTabState();
}

class _RanksTabState extends State<RanksTab> {
  String _type = 'revenue';
  List<RankRow> _rows = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final j = await context
          .read<ApiClient>()
          .get('/api/room/leaderboard?type=$_type&period=all');
      final rows = (j['rows'] as List? ?? [])
          .whereType<Map<String, dynamic>>()
          .map(RankRow.fromJson)
          .toList();
      if (mounted) setState(() => _rows = rows);
    } catch (e) {
      if (mounted) setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  String _value(RankRow r) => _type == 'revenue' ? euros(r.cents) : '${r.points} pt';

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      color: RoomTheme.room,
      onRefresh: _load,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          SegmentedButton<String>(
            segments: const [
              ButtonSegment(value: 'revenue', label: Text('Ricavi')),
              ButtonSegment(value: 'points', label: Text('Punti')),
            ],
            selected: {_type},
            showSelectedIcon: false,
            style: SegmentedButton.styleFrom(
              selectedBackgroundColor: const Color(0x14FFFFFF),
              selectedForegroundColor: RoomTheme.text,
              foregroundColor: RoomTheme.textFaint,
              side: const BorderSide(color: Color(0x1AFFFFFF)),
            ),
            onSelectionChanged: (s) {
              setState(() => _type = s.first);
              _load();
            },
          ),
          const SizedBox(height: 16),
          if (_loading)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 40),
              child: Center(child: CircularProgressIndicator(color: RoomTheme.room)),
            )
          else if (_error != null)
            EmptyState(icon: Icons.error_outline, text: _error!)
          else if (_rows.isEmpty)
            EmptyState(
              icon: Icons.emoji_events_outlined,
              text: _type == 'revenue'
                  ? 'Nessun founder condivide ancora i ricavi.'
                  : 'Classifica vuota per ora.',
            )
          else ...[
            for (final r in _rows.take(3)) _PodiumRow(row: r, value: _value(r), locked: widget.locked),
            if (_rows.length > 3) const SizedBox(height: 8),
            for (final r in _rows.skip(3)) _RankLine(row: r, value: _value(r), locked: widget.locked),
          ],
        ],
      ),
    );
  }
}

Color _medal(int rank) => switch (rank) {
      1 => RoomTheme.gold,
      2 => RoomTheme.silver,
      _ => RoomTheme.bronze,
    };

class _PodiumRow extends StatelessWidget {
  const _PodiumRow({required this.row, required this.value, this.locked = false});

  final RankRow row;
  final String value;
  final bool locked;

  @override
  Widget build(BuildContext context) {
    final c = _medal(row.rank);
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      decoration: BoxDecoration(
        color: c.withValues(alpha: 0.05),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: c.withValues(alpha: 0.45)),
      ),
      child: Row(
        children: [
          SizedBox(
            width: 32,
            child: Text(
              '${row.rank}º',
              style: TextStyle(color: c, fontSize: 16, fontWeight: FontWeight.w600),
            ),
          ),
          Expanded(child: _Owner(row: row, locked: locked)),
          Text(
            value,
            style: const TextStyle(
              color: RoomTheme.text,
              fontSize: 15,
              fontWeight: FontWeight.w600,
              fontFeatures: [FontFeature.tabularFigures()],
            ),
          ),
        ],
      ),
    );
  }
}

class _RankLine extends StatelessWidget {
  const _RankLine({required this.row, required this.value, this.locked = false});

  final RankRow row;
  final String value;
  final bool locked;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: const BoxDecoration(
        border: Border(bottom: BorderSide(color: RoomTheme.hairline)),
      ),
      child: Row(
        children: [
          SizedBox(
            width: 32,
            child: Text(
              '${row.rank}',
              style: const TextStyle(
                color: RoomTheme.textFaint,
                fontSize: 13,
                fontFeatures: [FontFeature.tabularFigures()],
              ),
            ),
          ),
          Expanded(child: _Owner(row: row, locked: locked)),
          Text(
            value,
            style: const TextStyle(
              color: RoomTheme.textDim,
              fontSize: 14,
              fontFeatures: [FontFeature.tabularFigures()],
            ),
          ),
        ],
      ),
    );
  }
}

class _Owner extends StatelessWidget {
  const _Owner({required this.row, this.locked = false});

  final RankRow row;
  final bool locked;

  @override
  Widget build(BuildContext context) {
    final sub = row.startups.isNotEmpty
        ? row.startups.join(', ')
        : (row.verified ? 'Ricavi verificati con Stripe' : null);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Flexible(
              child: locked
                  ? Semantics(
                      label: 'Nome visibile agli abbonati',
                      child: ExcludeSemantics(
                        child: ImageFiltered(
                          imageFilter: ImageFilter.blur(sigmaX: 4, sigmaY: 4),
                          child: Text(row.owner, style: const TextStyle(color: RoomTheme.text, fontSize: 14)),
                        ),
                      ),
                    )
                  : Text(
                      row.owner,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        color: RoomTheme.text,
                        fontSize: 14,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
            ),
            if (row.verified) ...[
              const SizedBox(width: 6),
              const Icon(Icons.verified_outlined, size: 14, color: RoomTheme.room),
            ],
          ],
        ),
        if (sub != null && !locked)
          Text(
            sub,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(color: RoomTheme.textFaint, fontSize: 12),
          ),
      ],
    );
  }
}

/// Importo in euro senza decimali, come `money()` di RanksTab.tsx.
String euros(int cents) {
  final whole = (cents / 100).round().toString();
  final buf = StringBuffer();
  for (var i = 0; i < whole.length; i++) {
    if (i > 0 && (whole.length - i) % 3 == 0) buf.write('.');
    buf.write(whole[i]);
  }
  return '€$buf';
}
