import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../../models/models.dart';
import '../../services/api_client.dart';
import '../../theme.dart';
import '../../widgets/common.dart';

// Pezzi condivisi dalle sezioni della community: avatar, conferme,
// segnalazioni e blocchi (stesse regole e API del sito).

/// Le emoji nel testo restano fuori, come sul web: il posto per le emoji
/// sono le reazioni.
final _emojiRe = RegExp(
  // Valida a runtime con unicode: true (\p{...}); il controllo statico non
  // considera il flag.
  // ignore: valid_regexps
  '[\\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\uFE0E\uFE0F\u200D\u20E3]',
  unicode: true,
);

String stripEmoji(String text) =>
    text.replaceAll(_emojiRe, '').replaceAll(RegExp(r'\s{2,}'), ' ').trim();

/// Avatar con iniziali e colore stabile per nome (come avatarGradient del web).
class NameAvatar extends StatelessWidget {
  const NameAvatar({super.key, required this.name, this.size = 36});

  final String name;
  final double size;

  @override
  Widget build(BuildContext context) {
    final seed = name.toLowerCase().codeUnits.fold<int>(0, (a, c) => (a * 31 + c) & 0x7fffffff);
    // Tonalità stabile per nome, saltando ciano e verde acqua (150°-210°):
    // la piattaforma non li usa.
    final h = seed % 300;
    final hue = (h < 150 ? h : h + 60).toDouble();
    final a = HSLColor.fromAHSL(1, hue, 0.55, 0.42).toColor();
    final b = HSLColor.fromAHSL(1, (hue + 40) % 360, 0.6, 0.3).toColor();
    return ExcludeSemantics(
      child: Container(
        width: size,
        height: size,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          gradient: LinearGradient(colors: [a, b], begin: Alignment.topLeft, end: Alignment.bottomRight),
        ),
        child: Text(
          initialsOf(name.replaceFirst('@', '')),
          style: TextStyle(color: Colors.white, fontSize: size * 0.36, fontWeight: FontWeight.w600),
        ),
      ),
    );
  }
}

/// Testo con le @menzioni evidenziate; la mia in arancione.
class MentionText extends StatelessWidget {
  const MentionText(this.text, {super.key, this.myHandle, this.style});

  final String text;
  final String? myHandle;
  final TextStyle? style;

  @override
  Widget build(BuildContext context) {
    final base = style ?? const TextStyle(color: RoomTheme.text, fontSize: 15, height: 1.4);
    final spans = <TextSpan>[];
    final re = RegExp(r'@[a-z0-9_]{3,24}', caseSensitive: false);
    var last = 0;
    for (final m in re.allMatches(text)) {
      if (m.start > last) spans.add(TextSpan(text: text.substring(last, m.start)));
      final me = myHandle != null && m.group(0)!.substring(1).toLowerCase() == myHandle!.toLowerCase();
      spans.add(TextSpan(
        text: m.group(0),
        style: TextStyle(
          color: me ? RoomTheme.ember : RoomTheme.roomBright,
          backgroundColor: (me ? RoomTheme.ember : RoomTheme.room).withValues(alpha: 0.15),
          fontWeight: FontWeight.w500,
        ),
      ));
      last = m.end;
    }
    if (last < text.length) spans.add(TextSpan(text: text.substring(last)));
    return Text.rich(TextSpan(style: base, children: spans));
  }
}

String shortDate(DateTime t) {
  final d = t.toLocal();
  return '${d.day.toString().padLeft(2, '0')}/${d.month.toString().padLeft(2, '0')} ${hhmm(d)}';
}

Future<bool> confirmAction(BuildContext context, {required String title, required String confirm, String? body}) async {
  final ok = await showDialog<bool>(
    context: context,
    builder: (ctx) => AlertDialog(
      backgroundColor: RoomTheme.card,
      title: Text(title, style: const TextStyle(color: RoomTheme.text, fontSize: 17, fontWeight: FontWeight.w600)),
      content: body == null ? null : Text(body, style: const TextStyle(color: RoomTheme.textDim)),
      actions: [
        TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Annulla', style: TextStyle(color: RoomTheme.textDim))),
        TextButton(onPressed: () => Navigator.pop(ctx, true), child: Text(confirm, style: const TextStyle(color: RoomTheme.danger))),
      ],
    ),
  );
  return ok == true;
}

const _reportReasons = {'spam': 'Spam', 'odio': 'Odio', 'nsfw': 'NSFW', 'altro': 'Altro'};

/// Segnala un contenuto (chat, topic, post, network, event).
Future<void> reportContent(BuildContext context, String targetType, String id) async {
  final api = context.read<ApiClient>();
  final messenger = ScaffoldMessenger.of(context);
  final reason = await showModalBottomSheet<String>(
    context: context,
    backgroundColor: RoomTheme.card,
    showDragHandle: true,
    builder: (ctx) => SafeArea(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Padding(
            padding: EdgeInsets.only(bottom: 8),
            child: Text('Perché lo segnali?', style: TextStyle(color: RoomTheme.text, fontSize: 16, fontWeight: FontWeight.w600)),
          ),
          for (final e in _reportReasons.entries)
            ListTile(title: Text(e.value), onTap: () => Navigator.pop(ctx, e.key)),
        ],
      ),
    ),
  );
  if (reason == null) return;
  try {
    await api.post('/api/room/reports', {'target_type': targetType, 'target_id': id, 'reason': reason});
    messenger.showSnackBar(const SnackBar(content: Text('Segnalazione inviata. La moderazione la rivede entro 24 ore.')));
  } on ApiException catch (e) {
    messenger.showSnackBar(SnackBar(content: Text(e.message)));
  }
}

/// Blocca un autore: i suoi contenuti spariscono per te.
Future<bool> blockAuthor(BuildContext context, String author) async {
  final api = context.read<ApiClient>();
  final messenger = ScaffoldMessenger.of(context);
  final ok = await confirmAction(
    context,
    title: 'Bloccare $author?',
    body: 'Non vedrai più i suoi messaggi e contenuti.',
    confirm: 'Blocca',
  );
  if (!ok) return false;
  try {
    final j = await api.post('/api/room/blocks', {'handle': author});
    messenger.showSnackBar(SnackBar(content: Text(j['message']?.toString() ?? '$author bloccato')));
    return true;
  } on ApiException catch (e) {
    messenger.showSnackBar(SnackBar(content: Text(e.message)));
    return false;
  }
}

/// Riga di reazioni sotto un contenuto: tocca per aggiungere o togliere.
class ReactionChips extends StatelessWidget {
  const ReactionChips({super.key, required this.reactions, required this.onTap});

  final List<Reaction> reactions;
  final void Function(String emoji) onTap;

  @override
  Widget build(BuildContext context) {
    if (reactions.isEmpty) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.only(top: 6),
      child: Wrap(
        spacing: 6,
        runSpacing: 6,
        children: [
          for (final r in reactions)
            Semantics(
              button: true,
              selected: r.mine,
              label: '${r.emoji} ${r.count}${r.mine ? ', anche tu' : ''}',
              child: InkWell(
                borderRadius: BorderRadius.circular(8),
                onTap: () => onTap(r.emoji),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: r.mine ? RoomTheme.room.withValues(alpha: 0.12) : RoomTheme.surface,
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: r.mine ? RoomTheme.room.withValues(alpha: 0.5) : RoomTheme.border),
                  ),
                  child: ExcludeSemantics(
                    child: Text(
                      '${r.emoji} ${r.count}',
                      style: TextStyle(
                        color: r.mine ? RoomTheme.roomBright : RoomTheme.textDim,
                        fontSize: 13,
                        fontFeatures: const [FontFeature.tabularFigures()],
                      ),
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

/// Riquadro per i form in un bottom sheet (nuovo topic, annuncio, evento).
Future<T?> showFormSheet<T>(BuildContext context, {required String title, required Widget Function(BuildContext) builder}) {
  return showModalBottomSheet<T>(
    context: context,
    isScrollControlled: true,
    backgroundColor: RoomTheme.card,
    showDragHandle: true,
    shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
    builder: (ctx) => Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.of(ctx).viewInsets.bottom),
      child: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(title, style: const TextStyle(color: RoomTheme.text, fontSize: 18, fontWeight: FontWeight.w600)),
              const SizedBox(height: 16),
              builder(ctx),
            ],
          ),
        ),
      ),
    ),
  );
}
