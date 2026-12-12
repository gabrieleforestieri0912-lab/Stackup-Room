import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../../models/models.dart';
import '../../services/api_client.dart';
import '../../state/room_state.dart';
import '../../theme.dart';
import '../../widgets/common.dart';
import 'community_common.dart';

/// Chat live in stile Discord, come ChatTab.tsx: messaggi raggruppati per
/// autore, separatori per giorno, reazioni sotto il messaggio, risposte,
/// modifica entro 15 minuti. Tieni premuto un messaggio per le azioni.
class ChatTab extends StatefulWidget {
  const ChatTab({super.key});

  @override
  State<ChatTab> createState() => _ChatTabState();
}

class _ChatTabState extends State<ChatTab> {
  final _input = TextEditingController();
  List<ChatMessage> _messages = [];
  ChatMessage? _replyTo;
  Timer? _timer;
  bool _loading = true;
  bool _sending = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _refresh();
    // Polling della lista intera ogni 5 secondi, come il web.
    _timer = Timer.periodic(const Duration(seconds: 5), (_) => _refresh(silent: true));
  }

  @override
  void dispose() {
    _timer?.cancel();
    _input.dispose();
    super.dispose();
  }

  ApiClient get _api => context.read<ApiClient>();

  Future<void> _refresh({bool silent = false}) async {
    if (_sending && silent) return;
    try {
      final j = await _api.get('/api/room/chat?limit=60');
      final list = (j['messages'] as List? ?? [])
          .whereType<Map<String, dynamic>>()
          .map(ChatMessage.fromJson)
          .toList()
        ..sort((a, b) => a.createdAt.compareTo(b.createdAt));
      if (!mounted) return;
      setState(() {
        _messages = list;
        _loading = false;
        _error = null;
      });
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() {
        _loading = false;
        if (!silent || e.status == 403) _error = e.message;
      });
    }
  }

  Future<void> _send() async {
    final text = stripEmoji(_input.text);
    if (text.isEmpty || _sending) return;
    final reply = _replyTo;
    setState(() {
      _sending = true;
      _replyTo = null;
    });
    _input.clear();
    try {
      await _api.post('/api/room/chat', {'body': text, 'reply_to': reply?.id});
      await _refresh();
    } on ApiException catch (e) {
      if (mounted) {
        _input.text = text;
        setState(() => _replyTo = reply);
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  Future<void> _react(ChatMessage m, String emoji) async {
    // Ottimistico, poi si riallinea dal server.
    setState(() => _messages = [
          for (final x in _messages) x.id == m.id ? x.withReactions(toggleReaction(x.reactions, emoji)) : x,
        ]);
    try {
      await _api.post('/api/room/chat/${m.id}', {'emoji': emoji});
    } on ApiException catch (_) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Reazione non salvata.')));
    }
    _refresh(silent: true);
  }

  Future<void> _edit(ChatMessage m) async {
    final c = TextEditingController(text: m.body);
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: RoomTheme.card,
        title: const Text('Modifica messaggio', style: TextStyle(color: RoomTheme.text, fontSize: 17)),
        content: TextField(controller: c, autofocus: true, maxLines: 4, minLines: 1),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Annulla')),
          TextButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Salva')),
        ],
      ),
    );
    final body = stripEmoji(c.text);
    c.dispose();
    if (ok != true || body.isEmpty || !mounted) return;
    try {
      await _api.patch('/api/room/chat/${m.id}', {'body': body});
      _refresh();
    } on ApiException catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
    }
  }

  Future<void> _delete(ChatMessage m) async {
    if (!await confirmAction(context, title: 'Eliminare il messaggio?', confirm: 'Elimina')) return;
    setState(() => _messages = _messages.where((x) => x.id != m.id).toList());
    try {
      await _api.delete('/api/room/chat/${m.id}');
    } on ApiException catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
    }
    _refresh(silent: true);
  }

  Future<void> _actions(ChatMessage m) async {
    final action = await showModalBottomSheet<String>(
      context: context,
      backgroundColor: RoomTheme.card,
      showDragHandle: true,
      builder: (ctx) => SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                for (final e in roomReactions)
                  IconButton(
                    tooltip: 'Reagisci con $e',
                    onPressed: () => Navigator.pop(ctx, 'react:$e'),
                    icon: Text(e, style: const TextStyle(fontSize: 26)),
                  ),
              ],
            ),
            const Divider(),
            ListTile(leading: const Icon(Icons.reply), title: const Text('Rispondi'), onTap: () => Navigator.pop(ctx, 'reply')),
            if (m.editable)
              ListTile(leading: const Icon(Icons.edit_outlined), title: const Text('Modifica'), onTap: () => Navigator.pop(ctx, 'edit')),
            if (m.mine)
              ListTile(
                leading: const Icon(Icons.delete_outline, color: RoomTheme.danger),
                title: const Text('Elimina', style: TextStyle(color: RoomTheme.danger)),
                onTap: () => Navigator.pop(ctx, 'delete'),
              ),
            if (!m.mine) ...[
              ListTile(leading: const Icon(Icons.flag_outlined), title: const Text('Segnala'), onTap: () => Navigator.pop(ctx, 'report')),
              ListTile(leading: const Icon(Icons.block), title: Text('Blocca ${m.author}'), onTap: () => Navigator.pop(ctx, 'block')),
            ],
          ],
        ),
      ),
    );
    if (action == null || !mounted) return;
    if (action.startsWith('react:')) return _react(m, action.substring(6));
    switch (action) {
      case 'reply':
        setState(() => _replyTo = m);
      case 'edit':
        await _edit(m);
      case 'delete':
        await _delete(m);
      case 'report':
        await reportContent(context, 'chat', m.id);
      case 'block':
        if (await blockAuthor(context, m.author)) _refresh();
    }
  }

  @override
  Widget build(BuildContext context) {
    final myHandle = context.watch<RoomState>().profile['handle']?.toString();
    // Righe dalla più recente (lista rovesciata: il fondo è il messaggio nuovo).
    final rows = <Widget>[];
    for (var i = _messages.length - 1; i >= 0; i--) {
      final m = _messages[i];
      final prev = i > 0 ? _messages[i - 1] : null;
      final grouped = prev != null && isGroupedWith(prev, m);
      rows.add(_MessageRow(
        m: m,
        grouped: grouped,
        myHandle: myHandle,
        onLongPress: () => _actions(m),
        onReact: (e) => _react(m, e),
      ));
      if (prev == null || !sameLocalDay(prev.createdAt, m.createdAt)) {
        rows.add(_DaySeparator(label: dayLabel(m.createdAt)));
      }
    }

    return Column(
      children: [
        Expanded(
          child: _loading
              ? const Center(child: CircularProgressIndicator(color: RoomTheme.room))
              : _error != null && _messages.isEmpty
                  ? EmptyState(icon: Icons.lock_outline, text: _error!)
                  : _messages.isEmpty
                      ? const EmptyState(
                          icon: Icons.chat_bubble_outline,
                          text: 'Nessun messaggio negli ultimi 7 giorni. Rompi il ghiaccio.',
                        )
                      : RefreshIndicator(
                          color: RoomTheme.room,
                          onRefresh: _refresh,
                          child: ListView(
                            reverse: true,
                            padding: const EdgeInsets.symmetric(vertical: 8),
                            children: rows,
                          ),
                        ),
        ),
        Container(
          padding: const EdgeInsets.fromLTRB(12, 8, 12, 12),
          decoration: const BoxDecoration(
            color: RoomTheme.surface,
            border: Border(top: BorderSide(color: RoomTheme.hairline)),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (_replyTo != null)
                Padding(
                  padding: const EdgeInsets.only(bottom: 6),
                  child: Row(
                    children: [
                      const Icon(Icons.reply, size: 14, color: RoomTheme.textFaint),
                      const SizedBox(width: 6),
                      Expanded(
                        child: Text(
                          'Rispondi a ${_replyTo!.author}',
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(color: RoomTheme.textDim, fontSize: 12),
                        ),
                      ),
                      IconButton(
                        tooltip: 'Annulla risposta',
                        visualDensity: VisualDensity.compact,
                        onPressed: () => setState(() => _replyTo = null),
                        icon: const Icon(Icons.close, size: 16, color: RoomTheme.textFaint),
                      ),
                    ],
                  ),
                ),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _input,
                      minLines: 1,
                      maxLines: 4,
                      maxLength: 2000,
                      style: const TextStyle(color: RoomTheme.text, fontSize: 15),
                      decoration: const InputDecoration(hintText: 'Scrivi in #generale', counterText: ''),
                      onSubmitted: (_) => _send(),
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton.filled(
                    onPressed: _sending ? null : _send,
                    tooltip: 'Invia',
                    style: IconButton.styleFrom(
                      backgroundColor: RoomTheme.room,
                      foregroundColor: RoomTheme.inkOnPrimary,
                      padding: const EdgeInsets.all(12),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                    icon: const Icon(Icons.arrow_upward, size: 18),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _DaySeparator extends StatelessWidget {
  const _DaySeparator({required this.label});
  final String label;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: Row(
        children: [
          const Expanded(child: Divider(color: RoomTheme.hairline)),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 10),
            child: Text(label, style: const TextStyle(color: RoomTheme.textFaint, fontSize: 12, fontWeight: FontWeight.w500)),
          ),
          const Expanded(child: Divider(color: RoomTheme.hairline)),
        ],
      ),
    );
  }
}

/// Un messaggio: il primo del gruppo mostra avatar, nome e ora.
class _MessageRow extends StatelessWidget {
  const _MessageRow({
    required this.m,
    required this.grouped,
    required this.myHandle,
    required this.onLongPress,
    required this.onReact,
  });

  final ChatMessage m;
  final bool grouped;
  final String? myHandle;
  final VoidCallback onLongPress;
  final void Function(String emoji) onReact;

  @override
  Widget build(BuildContext context) {
    final mentioned = !m.mine && mentionsMe(m.body, myHandle);
    return Semantics(
      label: '${m.mine ? 'Tu' : m.author}, ${hhmm(m.createdAt.toLocal())}',
      hint: 'Tieni premuto per le azioni',
      child: InkWell(
        onLongPress: onLongPress,
        child: Container(
          decoration: mentioned
              ? BoxDecoration(
                  color: RoomTheme.ember.withValues(alpha: 0.06),
                  border: const Border(left: BorderSide(color: RoomTheme.ember, width: 2)),
                )
              : null,
          padding: EdgeInsets.fromLTRB(16, grouped ? 2 : 10, 16, 2),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox(
                width: 40,
                child: grouped ? null : NameAvatar(name: m.author, size: 36),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (!grouped)
                      Row(
                        children: [
                          Flexible(
                            child: Text(
                              m.author,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                color: m.mine ? RoomTheme.roomBright : RoomTheme.text,
                                fontSize: 14,
                                fontWeight: FontWeight.w600,
                              ),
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
                    if (m.body.isNotEmpty) MentionText(m.body, myHandle: myHandle),
                    if (m.gifUrl != null)
                      Padding(
                        padding: const EdgeInsets.only(top: 4),
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(10),
                          child: Image.network(
                            m.gifUrl!,
                            height: 160,
                            fit: BoxFit.cover,
                            semanticLabel: 'GIF',
                            errorBuilder: (_, _, _) => const SizedBox.shrink(),
                          ),
                        ),
                      ),
                    if (m.edited)
                      const Text('(modificato)', style: TextStyle(color: RoomTheme.textGhost, fontSize: 11)),
                    ReactionChips(reactions: m.reactions, onTap: onReact),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
