import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../models/models.dart';
import '../../services/api_client.dart';
import '../../services/subscription_actions.dart';
import '../../theme.dart';
import '../../widgets/common.dart';
import 'community_common.dart';

/// Eventi (EventsTab.tsx). Visibili anche senza abbonamento: in quel caso il
/// server toglie link e autore, e partecipare o proporre eventi resta
/// riservato agli abbonati.
class EventsTab extends StatefulWidget {
  const EventsTab({super.key, this.locked = false});
  final bool locked;

  @override
  State<EventsTab> createState() => _EventsTabState();
}

class _EventsTabState extends State<EventsTab> {
  List<RoomEvent> _events = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  ApiClient get _api => context.read<ApiClient>();

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final j = await _api.get('/api/room/events');
      if (!mounted) return;
      setState(() => _events = (j['events'] as List? ?? []).whereType<Map<String, dynamic>>().map(RoomEvent.fromJson).toList());
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _toggle(RoomEvent e) async {
    setState(() => _events = [for (final x in _events) x.id == e.id ? x.withRsvp(!x.attending) : x]);
    try {
      final j = await _api.put('/api/room/events', {'event_id': e.id});
      final going = j['attending'] == true;
      if (mounted) setState(() => _events = [for (final x in _events) x.id == e.id ? e.withRsvp(going) : x]);
    } on ApiException catch (err) {
      if (mounted) {
        setState(() => _events = [for (final x in _events) x.id == e.id ? e : x]);
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(err.message)));
      }
    }
  }

  Future<void> _create() async {
    final title = TextEditingController();
    final desc = TextEditingController();
    final link = TextEditingController();
    DateTime? when;
    final ok = await showFormSheet<bool>(
      context,
      title: 'Nuovo evento',
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheet) => Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            TextField(controller: title, maxLength: 200, decoration: const InputDecoration(hintText: 'Lancio, demo day, call...', counterText: '')),
            const SizedBox(height: 8),
            TextField(controller: desc, maxLength: 2000, minLines: 2, maxLines: 5, decoration: const InputDecoration(hintText: 'Descrizione', counterText: '')),
            const SizedBox(height: 8),
            OutlinedButton.icon(
              onPressed: () async {
                final now = DateTime.now();
                final d = await showDatePicker(context: ctx, initialDate: now, firstDate: now, lastDate: DateTime(now.year + 2));
                if (d == null || !ctx.mounted) return;
                final t = await showTimePicker(context: ctx, initialTime: const TimeOfDay(hour: 18, minute: 0));
                if (t == null) return;
                setSheet(() => when = DateTime(d.year, d.month, d.day, t.hour, t.minute));
              },
              icon: const Icon(Icons.schedule, size: 16),
              label: Text(when == null ? 'Data e ora' : shortDate(when!)),
            ),
            const SizedBox(height: 8),
            TextField(controller: link, keyboardType: TextInputType.url, decoration: const InputDecoration(hintText: 'https://... (facoltativo)')),
            const SizedBox(height: 12),
            FilledButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Crea evento')),
          ],
        ),
      ),
    );
    final payload = {
      'title': stripEmoji(title.text),
      'description': stripEmoji(desc.text),
      'starts_at': when?.toUtc().toIso8601String() ?? '',
      'link': link.text.trim(),
    };
    title.dispose();
    desc.dispose();
    link.dispose();
    if (ok != true || !mounted) return;
    if ((payload['title'] as String).isEmpty || when == null) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Titolo e data richiesti')));
      return;
    }
    try {
      await _api.post('/api/room/events', payload);
      _load();
    } on ApiException catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
    }
  }

  Future<void> _remove(RoomEvent e) async {
    if (!await confirmAction(context, title: 'Eliminare l’evento?', confirm: 'Elimina')) return;
    try {
      await _api.delete('/api/room/events?id=${e.id}');
      _load();
    } on ApiException catch (err) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(err.message)));
    }
  }

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      color: RoomTheme.room,
      onRefresh: _load,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          if (widget.locked)
            const Row(
              children: [
                Icon(Icons.lock_outline, size: 14, color: RoomTheme.textFaint),
                SizedBox(width: 6),
                Expanded(
                  child: Text('Partecipare e proporre eventi è riservato agli abbonati.',
                      style: TextStyle(color: RoomTheme.textFaint, fontSize: 13)),
                ),
              ],
            )
          else
            Align(
              alignment: Alignment.centerRight,
              child: FilledButton.icon(style: RoomTheme.compact, onPressed: _create, icon: const Icon(Icons.add, size: 18), label: const Text('Evento')),
            ),
          const SizedBox(height: 12),
          if (_loading)
            const Padding(padding: EdgeInsets.symmetric(vertical: 40), child: Center(child: CircularProgressIndicator(color: RoomTheme.room)))
          else if (_error != null)
            EmptyState(icon: Icons.error_outline, text: _error!)
          else if (_events.isEmpty)
            const EmptyState(icon: Icons.event_outlined, text: 'Nessun evento in programma.')
          else
            for (final e in _events)
              _EventCard(
                event: e,
                locked: widget.locked,
                onRsvp: widget.locked ? () => showPlansSheet(context) : () => _toggle(e),
                onMenu: e.mine ? () => _remove(e) : (widget.locked ? null : () => reportContent(context, 'event', e.id)),
              ),
        ],
      ),
    );
  }
}

class _EventCard extends StatelessWidget {
  const _EventCard({required this.event, required this.locked, required this.onRsvp, this.onMenu});
  final RoomEvent event;
  final bool locked;
  final VoidCallback onRsvp;
  final VoidCallback? onMenu;

  @override
  Widget build(BuildContext context) {
    final e = event;
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: RoomTheme.card,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: RoomTheme.hairline),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(child: Text(e.title, style: const TextStyle(color: RoomTheme.text, fontSize: 15, fontWeight: FontWeight.w600))),
              if (onMenu != null)
                IconButton(
                  tooltip: e.mine ? 'Elimina evento' : 'Segnala evento',
                  visualDensity: VisualDensity.compact,
                  onPressed: onMenu,
                  icon: Icon(e.mine ? Icons.delete_outline : Icons.flag_outlined, size: 16, color: RoomTheme.textGhost),
                ),
            ],
          ),
          const SizedBox(height: 2),
          Text(
            '${shortDate(e.startsAt)} · ${e.author} · ${e.rsvps} partecipanti',
            style: const TextStyle(color: RoomTheme.roomBright, fontSize: 12, fontWeight: FontWeight.w500),
          ),
          if (e.description.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(e.description, style: const TextStyle(color: RoomTheme.textDim, fontSize: 13, height: 1.4)),
          ],
          const SizedBox(height: 10),
          Row(
            children: [
              if (e.link != null)
                TextButton(
                  onPressed: () => launchUrl(Uri.parse(e.link!), mode: LaunchMode.externalApplication),
                  child: const Text('Apri link'),
                ),
              const Spacer(),
              locked
                  ? OutlinedButton.icon(style: RoomTheme.compact, 
                      onPressed: onRsvp,
                      icon: const Icon(Icons.lock_outline, size: 14),
                      label: Semantics(label: 'Abbonati per partecipare a ${e.title}', child: const Text('Partecipa')),
                    )
                  : e.attending
                      ? FilledButton.tonalIcon(style: RoomTheme.compact, onPressed: onRsvp, icon: const Icon(Icons.check, size: 16), label: const Text('Partecipo'))
                      : OutlinedButton(style: RoomTheme.compact, onPressed: onRsvp, child: const Text('Partecipa')),
            ],
          ),
        ],
      ),
    );
  }
}
