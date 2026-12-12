import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../../models/models.dart';
import '../../services/api_client.dart';
import '../../theme.dart';
import '../../widgets/common.dart';
import 'community_common.dart';

/// Rete (NetworkTab.tsx): annunci "offro" / "cerco" tra founder.
class NetworkTab extends StatefulWidget {
  const NetworkTab({super.key});

  @override
  State<NetworkTab> createState() => _NetworkTabState();
}

class _NetworkTabState extends State<NetworkTab> {
  List<NetworkPost> _posts = [];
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
      final j = await _api.get('/api/room/network');
      if (!mounted) return;
      setState(() => _posts = (j['posts'] as List? ?? []).whereType<Map<String, dynamic>>().map(NetworkPost.fromJson).toList());
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _newPost() async {
    final title = TextEditingController();
    final body = TextEditingController();
    final contact = TextEditingController();
    var kind = 'offro';
    final ok = await showFormSheet<bool>(
      context,
      title: 'Nuovo annuncio',
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheet) => Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SegmentedButton<String>(
              segments: const [
                ButtonSegment(value: 'offro', label: Text('Offro')),
                ButtonSegment(value: 'cerco', label: Text('Cerco')),
              ],
              selected: {kind},
              showSelectedIcon: false,
              onSelectionChanged: (s) => setSheet(() => kind = s.first),
            ),
            const SizedBox(height: 12),
            TextField(controller: title, maxLength: 200, decoration: const InputDecoration(hintText: 'Es. Cerco un co-founder tecnico', counterText: '')),
            const SizedBox(height: 8),
            TextField(controller: body, maxLength: 2000, minLines: 2, maxLines: 6, decoration: const InputDecoration(hintText: 'Dettagli', counterText: '')),
            const SizedBox(height: 8),
            TextField(controller: contact, maxLength: 200, decoration: const InputDecoration(hintText: 'Come contattarti (facoltativo)', counterText: '')),
            const SizedBox(height: 12),
            FilledButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Pubblica')),
          ],
        ),
      ),
    );
    final t = stripEmoji(title.text);
    final payload = {'kind': kind, 'title': t, 'body': stripEmoji(body.text), 'contact': contact.text.trim()};
    title.dispose();
    body.dispose();
    contact.dispose();
    if (ok != true || t.isEmpty || !mounted) return;
    try {
      await _api.post('/api/room/network', payload);
      _load();
    } on ApiException catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
    }
  }

  Future<void> _remove(NetworkPost p) async {
    if (!await confirmAction(context, title: 'Eliminare l’annuncio?', confirm: 'Elimina')) return;
    try {
      await _api.delete('/api/room/network?id=${p.id}');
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
              const Expanded(
                child: Text('Collaborazioni, offerte e richieste tra founder',
                    style: TextStyle(color: RoomTheme.textDim, fontSize: 13)),
              ),
              FilledButton.icon(style: RoomTheme.compact, onPressed: _newPost, icon: const Icon(Icons.add, size: 18), label: const Text('Annuncio')),
            ],
          ),
          const SizedBox(height: 12),
          if (_loading)
            const Padding(padding: EdgeInsets.symmetric(vertical: 40), child: Center(child: CircularProgressIndicator(color: RoomTheme.room)))
          else if (_error != null)
            EmptyState(icon: Icons.error_outline, text: _error!)
          else if (_posts.isEmpty)
            const EmptyState(icon: Icons.handshake_outlined, text: 'Nessun annuncio. Scrivi cosa offri o cosa cerchi.')
          else
            for (final p in _posts) NetworkCard(post: p, onMenu: () => p.mine ? _remove(p) : reportContent(context, 'network', p.id)),
        ],
      ),
    );
  }
}

class NetworkCard extends StatelessWidget {
  const NetworkCard({super.key, required this.post, this.onMenu});
  final NetworkPost post;
  final VoidCallback? onMenu;

  @override
  Widget build(BuildContext context) {
    final offro = post.kind == 'offro';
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
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(
                  color: offro ? RoomTheme.room.withValues(alpha: 0.15) : RoomTheme.surface,
                  borderRadius: BorderRadius.circular(6),
                  border: Border.all(color: RoomTheme.border),
                ),
                child: Text(offro ? 'Offro' : 'Cerco',
                    style: TextStyle(color: offro ? RoomTheme.roomBright : RoomTheme.textDim, fontSize: 11, fontWeight: FontWeight.w500)),
              ),
              const Spacer(),
              if (onMenu != null)
                IconButton(
                  tooltip: post.mine ? 'Elimina annuncio' : 'Segnala annuncio',
                  visualDensity: VisualDensity.compact,
                  onPressed: onMenu,
                  icon: Icon(post.mine ? Icons.delete_outline : Icons.flag_outlined, size: 16, color: RoomTheme.textGhost),
                ),
            ],
          ),
          const SizedBox(height: 6),
          Text(post.title, style: const TextStyle(color: RoomTheme.text, fontSize: 15, fontWeight: FontWeight.w600)),
          if (post.body.isNotEmpty) ...[
            const SizedBox(height: 4),
            Text(post.body, style: const TextStyle(color: RoomTheme.textDim, fontSize: 13, height: 1.4)),
          ],
          if (post.contact != null) ...[
            const SizedBox(height: 6),
            SelectableText('Contatto: ${post.contact}', style: const TextStyle(color: RoomTheme.roomBright, fontSize: 13)),
          ],
          const SizedBox(height: 8),
          Text('${post.author} · ${shortDate(post.createdAt)}', style: const TextStyle(color: RoomTheme.textFaint, fontSize: 12)),
        ],
      ),
    );
  }
}
