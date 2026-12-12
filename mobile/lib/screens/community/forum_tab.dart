import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../../models/models.dart';
import '../../services/api_client.dart';
import '../../theme.dart';
import '../../widgets/common.dart';
import 'community_common.dart';

/// Forum della Room (ForumTab.tsx): topic filtrabili per tag, nuovo topic,
/// pagina di dettaglio con risposte e reazioni.
class ForumTab extends StatefulWidget {
  const ForumTab({super.key});

  @override
  State<ForumTab> createState() => _ForumTabState();
}

class _ForumTabState extends State<ForumTab> {
  String? _tag;
  List<ForumTopic> _topics = [];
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
      final j = await context.read<ApiClient>().get('/api/room/forum${_tag == null ? '' : '?tag=$_tag'}');
      if (!mounted) return;
      setState(() => _topics = (j['topics'] as List? ?? [])
          .whereType<Map<String, dynamic>>()
          .map(ForumTopic.fromJson)
          .toList());
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _newTopic() async {
    final title = TextEditingController();
    final body = TextEditingController();
    var tag = 'discussione';
    final ok = await showFormSheet<bool>(
      context,
      title: 'Nuovo topic',
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheet) => Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Wrap(
              spacing: 6,
              children: [
                for (final e in forumTags.entries)
                  ChoiceChip(
                    label: Text(e.value),
                    selected: tag == e.key,
                    showCheckmark: false,
                    onSelected: (_) => setSheet(() => tag = e.key),
                  ),
              ],
            ),
            const SizedBox(height: 12),
            TextField(controller: title, maxLength: 200, decoration: const InputDecoration(hintText: 'Titolo', counterText: '')),
            const SizedBox(height: 8),
            TextField(
              controller: body,
              maxLength: 5000,
              minLines: 3,
              maxLines: 8,
              decoration: const InputDecoration(hintText: 'Racconta il contesto, cosa hai provato, cosa chiedi', counterText: ''),
            ),
            const SizedBox(height: 12),
            FilledButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Pubblica')),
          ],
        ),
      ),
    );
    final t = stripEmoji(title.text);
    final b = stripEmoji(body.text);
    title.dispose();
    body.dispose();
    if (ok != true || t.isEmpty || !mounted) return;
    try {
      await context.read<ApiClient>().post('/api/room/forum', {'title': t, 'body': b, 'tag': tag});
      _load();
    } on ApiException catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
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
          Row(
            children: [
              Expanded(
                child: SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: [
                      _TagChip(label: 'Tutti', selected: _tag == null, onTap: () {
                        setState(() => _tag = null);
                        _load();
                      }),
                      for (final e in forumTags.entries)
                        _TagChip(label: e.value, selected: _tag == e.key, onTap: () {
                          setState(() => _tag = e.key);
                          _load();
                        }),
                    ],
                  ),
                ),
              ),
              const SizedBox(width: 8),
              FilledButton.icon(style: RoomTheme.compact, 
                onPressed: _newTopic,
                icon: const Icon(Icons.add, size: 18),
                label: const Text('Topic'),
              ),
            ],
          ),
          const SizedBox(height: 12),
          if (_loading)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 40),
              child: Center(child: CircularProgressIndicator(color: RoomTheme.room)),
            )
          else if (_error != null)
            EmptyState(icon: Icons.error_outline, text: _error!)
          else if (_topics.isEmpty)
            const EmptyState(icon: Icons.forum_outlined, text: 'Ancora nessun topic. Apri il primo.')
          else
            for (final t in _topics)
              TopicCard(
                topic: t,
                onTap: () async {
                  await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => TopicScreen(topicId: t.id)));
                  _load();
                },
              ),
        ],
      ),
    );
  }
}

class _TagChip extends StatelessWidget {
  const _TagChip({required this.label, required this.selected, required this.onTap});
  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(right: 6),
        child: ChoiceChip(label: Text(label), selected: selected, showCheckmark: false, onSelected: (_) => onTap()),
      );
}

class TagBadge extends StatelessWidget {
  const TagBadge(this.tag, {super.key});
  final String tag;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
        decoration: BoxDecoration(
          color: tag == 'show' ? RoomTheme.room.withValues(alpha: 0.15) : RoomTheme.surface,
          borderRadius: BorderRadius.circular(6),
          border: Border.all(color: RoomTheme.border),
        ),
        child: Text(
          forumTags[tag] ?? tag,
          style: TextStyle(color: tag == 'show' ? RoomTheme.roomBright : RoomTheme.textDim, fontSize: 11, fontWeight: FontWeight.w500),
        ),
      );
}

class TopicCard extends StatelessWidget {
  const TopicCard({super.key, required this.topic, this.onTap});
  final ForumTopic topic;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Material(
        color: RoomTheme.card,
        borderRadius: BorderRadius.circular(14),
        child: InkWell(
          borderRadius: BorderRadius.circular(14),
          onTap: onTap,
          child: Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: RoomTheme.hairline),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    TagBadge(topic.tag),
                    const Spacer(),
                    const Icon(Icons.mode_comment_outlined, size: 14, color: RoomTheme.textFaint),
                    const SizedBox(width: 4),
                    Text('${topic.replies}', style: const TextStyle(color: RoomTheme.textFaint, fontSize: 12)),
                  ],
                ),
                const SizedBox(height: 8),
                Text(topic.title, style: const TextStyle(color: RoomTheme.text, fontSize: 15, fontWeight: FontWeight.w600)),
                if (topic.body.isNotEmpty) ...[
                  const SizedBox(height: 4),
                  Text(topic.body, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(color: RoomTheme.textDim, fontSize: 13)),
                ],
                const SizedBox(height: 8),
                Text('${topic.author} · ${shortDate(topic.createdAt)}', style: const TextStyle(color: RoomTheme.textFaint, fontSize: 12)),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Dettaglio di un topic con risposte (forum/[id] sul web).
class TopicScreen extends StatefulWidget {
  const TopicScreen({super.key, required this.topicId});
  final String topicId;

  @override
  State<TopicScreen> createState() => _TopicScreenState();
}

class _TopicScreenState extends State<TopicScreen> {
  ForumTopic? _topic;
  List<ForumPost> _posts = [];
  String? _error;
  final _reply = TextEditingController();
  bool _sending = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _reply.dispose();
    super.dispose();
  }

  ApiClient get _api => context.read<ApiClient>();

  Future<void> _load() async {
    try {
      final j = await _api.get('/api/room/forum/${widget.topicId}');
      if (!mounted) return;
      setState(() {
        _topic = ForumTopic.fromJson((j['topic'] as Map<String, dynamic>?) ?? {});
        _posts = (j['posts'] as List? ?? []).whereType<Map<String, dynamic>>().map(ForumPost.fromJson).toList();
      });
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    }
  }

  Future<void> _react(String emoji) async {
    final t = _topic;
    if (t == null) return;
    setState(() => _topic = ForumTopic(
          id: t.id,
          title: t.title,
          body: t.body,
          tag: t.tag,
          author: t.author,
          mine: t.mine,
          createdAt: t.createdAt,
          replies: t.replies,
          reactions: toggleReaction(t.reactions, emoji),
        ));
    try {
      await _api.post('/api/room/forum/${t.id}', {'target_type': 'topic', 'target_id': t.id, 'emoji': emoji});
    } on ApiException catch (_) {
      _load();
    }
  }

  Future<void> _send() async {
    final body = stripEmoji(_reply.text);
    if (body.isEmpty || _sending) return;
    setState(() => _sending = true);
    try {
      await _api.put('/api/room/forum', {'topic_id': widget.topicId, 'body': body});
      _reply.clear();
      await _load();
    } on ApiException catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  Future<void> _menu() async {
    final t = _topic;
    if (t == null) return;
    if (t.mine) {
      if (!await confirmAction(context, title: 'Eliminare il topic?', confirm: 'Elimina')) return;
      try {
        await _api.delete('/api/room/forum?id=${t.id}');
        if (mounted) Navigator.of(context).pop();
      } on ApiException catch (e) {
        if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    } else {
      await reportContent(context, 'topic', t.id);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = _topic;
    return Scaffold(
      backgroundColor: RoomTheme.bg,
      appBar: AppBar(
        backgroundColor: RoomTheme.bg,
        title: const Text('Forum'),
        actions: [
          if (t != null)
            IconButton(
              tooltip: t.mine ? 'Elimina topic' : 'Segnala topic',
              onPressed: _menu,
              icon: Icon(t.mine ? Icons.delete_outline : Icons.flag_outlined),
            ),
        ],
      ),
      body: _error != null
          ? EmptyState(icon: Icons.error_outline, text: _error!)
          : t == null
              ? const Center(child: CircularProgressIndicator(color: RoomTheme.room))
              : Column(
                  children: [
                    Expanded(
                      child: ListView(
                        padding: const EdgeInsets.all(16),
                        children: [
                          TagBadge(t.tag),
                          const SizedBox(height: 8),
                          Text(t.title, style: const TextStyle(color: RoomTheme.text, fontSize: 20, fontWeight: FontWeight.w600)),
                          const SizedBox(height: 4),
                          Text('${t.author} · ${shortDate(t.createdAt)}', style: const TextStyle(color: RoomTheme.textFaint, fontSize: 12)),
                          if (t.body.isNotEmpty) ...[
                            const SizedBox(height: 12),
                            MentionText(t.body),
                          ],
                          const SizedBox(height: 8),
                          Wrap(
                            spacing: 4,
                            children: [
                              for (final e in roomReactions)
                                if (!t.reactions.any((r) => r.emoji == e))
                                  IconButton(
                                    tooltip: 'Reagisci con $e',
                                    visualDensity: VisualDensity.compact,
                                    onPressed: () => _react(e),
                                    icon: Opacity(opacity: 0.5, child: Text(e, style: const TextStyle(fontSize: 16))),
                                  ),
                            ],
                          ),
                          ReactionChips(reactions: t.reactions, onTap: _react),
                          const SizedBox(height: 16),
                          Text(
                            _posts.isEmpty ? 'Nessuna risposta per ora' : '${_posts.length} risposte',
                            style: const TextStyle(color: RoomTheme.textDim, fontSize: 13, fontWeight: FontWeight.w500),
                          ),
                          const SizedBox(height: 8),
                          for (final p in _posts)
                            Container(
                              margin: const EdgeInsets.only(bottom: 8),
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: RoomTheme.card,
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: RoomTheme.hairline),
                              ),
                              child: Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  NameAvatar(name: p.author, size: 30),
                                  const SizedBox(width: 10),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text('${p.author} · ${shortDate(p.createdAt)}',
                                            style: const TextStyle(color: RoomTheme.textFaint, fontSize: 12)),
                                        const SizedBox(height: 2),
                                        MentionText(p.body, style: const TextStyle(color: RoomTheme.text, fontSize: 14, height: 1.4)),
                                      ],
                                    ),
                                  ),
                                  if (!p.mine)
                                    IconButton(
                                      tooltip: 'Segnala risposta',
                                      visualDensity: VisualDensity.compact,
                                      onPressed: () => reportContent(context, 'post', p.id),
                                      icon: const Icon(Icons.flag_outlined, size: 16, color: RoomTheme.textGhost),
                                    ),
                                ],
                              ),
                            ),
                        ],
                      ),
                    ),
                    SafeArea(
                      top: false,
                      child: Container(
                        padding: const EdgeInsets.fromLTRB(12, 8, 12, 12),
                        decoration: const BoxDecoration(
                          color: RoomTheme.surface,
                          border: Border(top: BorderSide(color: RoomTheme.hairline)),
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              child: TextField(
                                controller: _reply,
                                minLines: 1,
                                maxLines: 4,
                                decoration: const InputDecoration(hintText: 'Rispondi al topic'),
                              ),
                            ),
                            const SizedBox(width: 8),
                            IconButton.filled(
                              tooltip: 'Invia risposta',
                              onPressed: _sending ? null : _send,
                              style: IconButton.styleFrom(
                                backgroundColor: RoomTheme.room,
                                foregroundColor: RoomTheme.inkOnPrimary,
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                              ),
                              icon: const Icon(Icons.arrow_upward, size: 18),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
    );
  }
}
