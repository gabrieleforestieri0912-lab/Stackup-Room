import 'dart:ui' show ImageFilter;

import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../models/models.dart';
import '../services/api_client.dart';
import '../services/subscription_actions.dart';
import '../state/room_state.dart';
import '../theme.dart';
import '../widgets/common.dart';
import 'community/chat_tab.dart';
import 'community/community_common.dart';
import 'community/events_tab.dart';
import 'community/forum_tab.dart';
import 'community/network_tab.dart';

/// Sezioni della Room, stesse etichette e ordine di /room/community.
const _sections = [
  (label: 'Chat', icon: Icons.chat_bubble_outline),
  (label: 'Stanze', icon: Icons.headphones_outlined),
  (label: 'Classifiche', icon: Icons.emoji_events_outlined),
  (label: 'Rete', icon: Icons.public),
  (label: 'Eventi', icon: Icons.calendar_today_outlined),
];

/// Tab "Room": la community, come /room/community sul web.
///
/// Chi non è abbonato vede un'anteprima graduata: chat, stanze e rete
/// d'esempio sfocate con la scrittura disattivata, classifiche con cifre vere
/// e nomi già mascherati dal server, eventi visibili con la partecipazione
/// bloccata, e una barra "Entra nella Room" che apre i piani.
class ClubScreen extends StatefulWidget {
  const ClubScreen({super.key});

  @override
  State<ClubScreen> createState() => _ClubScreenState();
}

class _ClubScreenState extends State<ClubScreen> {
  int _tab = 0;
  bool _liveChat = true;

  @override
  Widget build(BuildContext context) {
    final sub = context.watch<RoomState>().subscription;
    if (sub == null) {
      return const Center(child: CircularProgressIndicator(color: RoomTheme.room));
    }
    final locked = !sub.active;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Padding(
          padding: EdgeInsets.fromLTRB(16, 16, 16, 8),
          child: PageTitle('La Room', sub: 'La community dei founder che shippano ogni giorno'),
        ),
        _SectionBar(selected: _tab, onSelect: (i) => setState(() => _tab = i)),
        if (_tab == 0)
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
            child: SizedBox(
              width: double.infinity,
              child: SegmentedButton<bool>(
                segments: const [
                  ButtonSegment(value: true, label: Text('Chat live')),
                  ButtonSegment(value: false, label: Text('Forum')),
                ],
                selected: {_liveChat},
                showSelectedIcon: false,
                onSelectionChanged: (s) => setState(() => _liveChat = s.first),
              ),
            ),
          ),
        Expanded(child: _body(locked)),
        if (locked) JoinBar(subscription: sub),
      ],
    );
  }

  Widget _body(bool locked) {
    // Chiave per sezione: cambiare scheda ricrea la sezione e la ricarica.
    final key = ValueKey('$_tab-$_liveChat-$locked');
    switch (_tab) {
      case 0:
        if (_liveChat) return locked ? const LockedChatTab() : ChatTab(key: key);
        return locked ? const LockedForumPreview() : ForumTab(key: key);
      case 1:
        return locked ? const LockedForumPreview() : ForumTab(key: key);
      case 2:
        return RanksTab(key: key, locked: locked);
      case 3:
        return locked ? const LockedNetworkPreview() : NetworkTab(key: key);
      default:
        return EventsTab(key: key, locked: locked);
    }
  }
}

class _SectionBar extends StatelessWidget {
  const _SectionBar({required this.selected, required this.onSelect});
  final int selected;
  final void Function(int) onSelect;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: RoomTheme.hairline))),
      child: Row(
        children: [
          for (var i = 0; i < _sections.length; i++)
            Expanded(
              child: Semantics(
                selected: i == selected,
                button: true,
                child: InkWell(
                  onTap: () => onSelect(i),
                  child: Padding(
                    padding: const EdgeInsets.only(top: 6),
                    child: Column(
                      children: [
                        Icon(_sections[i].icon, size: 18, color: i == selected ? RoomTheme.room : RoomTheme.textFaint),
                        const SizedBox(height: 4),
                        Text(
                          _sections[i].label,
                          maxLines: 1,
                          overflow: TextOverflow.fade,
                          softWrap: false,
                          style: TextStyle(
                            color: i == selected ? RoomTheme.text : RoomTheme.textFaint,
                            fontSize: 12,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Container(
                          height: 2,
                          decoration: BoxDecoration(
                            color: i == selected ? RoomTheme.room : Colors.transparent,
                            borderRadius: BorderRadius.circular(2),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// Barra fissa per chi non è abbonato: apre i piani e il checkout Stripe.
class JoinBar extends StatelessWidget {
  const JoinBar({super.key, required this.subscription});

  final RoomSubscription subscription;

  @override
  Widget build(BuildContext context) {
    final issue = subscription.paymentIssue;
    return Container(
      margin: const EdgeInsets.fromLTRB(12, 4, 12, 12),
      padding: const EdgeInsets.fromLTRB(14, 10, 10, 10),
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
                      ? 'Aggiorna il metodo di pagamento'
                      : subscription.available
                          ? 'Chat, stanze, classifiche, rete ed eventi'
                          : 'Gli abbonamenti apriranno a breve',
                  style: const TextStyle(color: RoomTheme.textFaint, fontSize: 12, height: 1.3),
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          if (issue && subscription.canManage)
            FilledButton(style: RoomTheme.compact, onPressed: () => openBillingPortal(context), child: const Text('Aggiorna'))
          else if (subscription.available)
            FilledButton(style: RoomTheme.compact, onPressed: () => showPlansSheet(context), child: const Text('Abbonati'))
          else
            TextButton(
              onPressed: () => context.read<RoomState>().refreshSubscription(),
              child: const Text('Aggiorna', style: TextStyle(color: RoomTheme.room)),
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
                Text(caption, textAlign: TextAlign.center, style: const TextStyle(color: RoomTheme.textDim, fontSize: 14)),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

// Contenuti d'esempio: per chi non è abbonato quelli veri non arrivano mai.
final _sampleMessages = [
  ('@marta', 'Lanciato il piano annuale: 3 clienti nelle prime 24 ore'),
  ('@luca', 'Qualcuno ha provato a mettere il prezzo in pagina subito?'),
  ('@giulia', 'Io sì, meno iscritti ma molto più motivati'),
  ('@paolo', 'Standup fatto, oggi chiudo la pagina di onboarding'),
  ('@sara', 'Chi è in call alle 18 per la demo?'),
];

final _sampleTopics = [
  ForumTopic(id: 't1', title: 'Come avete trovato i primi 10 clienti?', body: 'Sto provando con LinkedIn ma rispondono in pochi.', tag: 'ask', author: '@luca', mine: false, createdAt: DateTime.utc(2026, 1, 1), replies: 12),
  ForumTopic(id: 't2', title: 'Ho rifatto la landing: prima e dopo', body: 'Conversione passata dal 2% al 5%.', tag: 'show', author: '@marta', mine: false, createdAt: DateTime.utc(2026, 1, 1), replies: 8),
  ForumTopic(id: 't3', title: 'Prezzo mensile o annuale per partire?', body: 'Pro e contro per un SaaS piccolo.', tag: 'discussione', author: '@giulia', mine: false, createdAt: DateTime.utc(2026, 1, 1), replies: 5),
];

final _sampleNetwork = [
  NetworkPost(id: 'n1', kind: 'cerco', title: 'Co-founder tecnico per app di prenotazioni', body: 'Ho già 40 utenti in lista d’attesa.', author: '@sara', mine: false, createdAt: DateTime.utc(2026, 1, 1)),
  NetworkPost(id: 'n2', kind: 'offro', title: 'Revisione gratuita della tua landing', body: 'Faccio design da 8 anni, 3 posti a settimana.', author: '@paolo', mine: false, createdAt: DateTime.utc(2026, 1, 1)),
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
              children: [
                for (final (author, body) in _sampleMessages)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 14),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        NameAvatar(name: author),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(author, style: const TextStyle(color: RoomTheme.text, fontWeight: FontWeight.w600, fontSize: 14)),
                              Text(body, style: const TextStyle(color: RoomTheme.textDim, fontSize: 14)),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
              ],
            ),
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(12, 8, 12, 4),
          child: Semantics(
            button: true,
            label: 'Abbonati per scrivere nella chat',
            child: InkWell(
              borderRadius: BorderRadius.circular(12),
              onTap: () => showPlansSheet(context),
              child: Container(
                height: 48,
                padding: const EdgeInsets.symmetric(horizontal: 14),
                decoration: BoxDecoration(
                  color: RoomTheme.surface,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: RoomTheme.hairline),
                ),
                child: const ExcludeSemantics(
                  child: Row(
                    children: [
                      Icon(Icons.lock_outline, size: 16, color: RoomTheme.textFaint),
                      SizedBox(width: 8),
                      Text('Abbonati per scrivere in #generale', style: TextStyle(color: RoomTheme.textFaint, fontSize: 14)),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class LockedForumPreview extends StatelessWidget {
  const LockedForumPreview({super.key});

  @override
  Widget build(BuildContext context) => LockedPreview(
        caption: 'Domande, lavori da mostrare e discussioni tra founder',
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 28, 16, 8),
          children: [for (final t in _sampleTopics) TopicCard(topic: t)],
        ),
      );
}

class LockedNetworkPreview extends StatelessWidget {
  const LockedNetworkPreview({super.key});

  @override
  Widget build(BuildContext context) => LockedPreview(
        caption: 'Collaborazioni, offerte e richieste tra founder',
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 28, 16, 8),
          children: [for (final p in _sampleNetwork) NetworkCard(post: p)],
        ),
      );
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
