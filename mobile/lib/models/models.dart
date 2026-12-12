// Modelli dei dati della Room (formato identico alle API web).

class Startup {
  Startup({
    required this.id,
    required this.name,
    this.domain,
    this.logoUrl,
    this.stage = 'idea',
    this.tagline,
    this.archived = false,
  });

  final String id;
  final String name;
  final bool archived;
  final String? domain;
  final String? logoUrl;
  final String stage;
  final String? tagline;

  factory Startup.fromJson(Map<String, dynamic> j) => Startup(
        id: j['id']?.toString() ?? '',
        name: j['name']?.toString() ?? 'Startup',
        domain: j['domain'] as String?,
        logoUrl: j['logo_url'] as String?,
        stage: j['stage']?.toString() ?? 'idea',
        tagline: j['tagline'] as String?,
        archived: j['archived'] == true,
      );
}

/// Reazione aggregata: emoji, quante persone, se c'è anche la mia.
class Reaction {
  const Reaction(this.emoji, this.count, this.mine);
  final String emoji;
  final int count;
  final bool mine;

  static List<Reaction> listFrom(Object? raw) => (raw as List? ?? [])
      .whereType<Map<String, dynamic>>()
      .map((r) => Reaction(r['emoji']?.toString() ?? '', (r['count'] as num?)?.toInt() ?? 0, r['mine'] == true))
      .where((r) => r.emoji.isNotEmpty && r.count > 0)
      .toList();
}

/// Reazioni accettate dal server (EMOJI in src/lib/room/community.ts).
const roomReactions = ['🔥', '🚀', '💡', '🙌'];

/// Applica la mia reazione in modo ottimistico, come la chat web.
List<Reaction> toggleReaction(List<Reaction> list, String emoji) {
  final i = list.indexWhere((r) => r.emoji == emoji);
  if (i < 0) return [...list, Reaction(emoji, 1, true)];
  final r = list[i];
  final next = r.mine ? Reaction(emoji, r.count - 1, false) : Reaction(emoji, r.count + 1, true);
  return [
    for (var j = 0; j < list.length; j++)
      if (j != i) list[j] else if (next.count > 0) next,
  ];
}

class ChatMessage {
  ChatMessage({
    required this.id,
    required this.body,
    required this.author,
    required this.mine,
    required this.createdAt,
    this.replyAuthor,
    this.replyBody,
    this.gifUrl,
    this.edited = false,
    this.reactions = const [],
  });

  final String id;
  final String body;
  final String author;
  final bool mine;
  final DateTime createdAt;
  final String? replyAuthor;
  final String? replyBody;
  final String? gifUrl;
  final bool edited;
  final List<Reaction> reactions;

  /// Si può modificare entro 15 minuti (regola del server).
  bool get editable => mine && DateTime.now().difference(createdAt) < const Duration(minutes: 15);

  ChatMessage withReactions(List<Reaction> r) => ChatMessage(
        id: id,
        body: body,
        author: author,
        mine: mine,
        createdAt: createdAt,
        replyAuthor: replyAuthor,
        replyBody: replyBody,
        gifUrl: gifUrl,
        edited: edited,
        reactions: r,
      );

  factory ChatMessage.fromJson(Map<String, dynamic> j) {
    final reply = j['reply'] as Map<String, dynamic>?;
    // Il server marca `hidden` le anteprime di autori bloccati: non mostrarle.
    final showReply = reply != null && reply['hidden'] != true;
    final gif = j['gif_url']?.toString() ?? '';
    return ChatMessage(
      id: j['id']?.toString() ?? '',
      body: j['body']?.toString() ?? '',
      author: j['author']?.toString() ?? 'Founder',
      mine: j['mine'] == true,
      createdAt: DateTime.tryParse(j['created_at']?.toString() ?? '') ??
          DateTime.now(),
      replyAuthor: showReply ? reply['author'] as String? : null,
      replyBody: showReply ? reply['body'] as String? : null,
      gifUrl: gif.isEmpty ? null : gif,
      edited: j['edited_at'] != null,
      reactions: Reaction.listFrom(j['reactions']),
    );
  }
}

/// Messaggi dello stesso autore entro 5 minuti si raggruppano (stile Discord).
bool isGroupedWith(ChatMessage prev, ChatMessage m) =>
    prev.author == m.author &&
    m.createdAt.difference(prev.createdAt).abs() < const Duration(minutes: 5) &&
    sameLocalDay(prev.createdAt, m.createdAt);

bool sameLocalDay(DateTime a, DateTime b) {
  final x = a.toLocal(), y = b.toLocal();
  return x.year == y.year && x.month == y.month && x.day == y.day;
}

/// Etichetta del separatore di giorno: Oggi, Ieri o la data.
String dayLabel(DateTime t, [DateTime? now]) {
  final n = (now ?? DateTime.now()).toLocal();
  final d = t.toLocal();
  final today = DateTime(n.year, n.month, n.day);
  final day = DateTime(d.year, d.month, d.day);
  final diff = today.difference(day).inDays;
  if (diff == 0) return 'Oggi';
  if (diff == 1) return 'Ieri';
  return '${d.day.toString().padLeft(2, '0')}/${d.month.toString().padLeft(2, '0')}/${d.year}';
}

/// Il messaggio mi menziona (@handle), come mentionsMe() del web.
bool mentionsMe(String body, String? myHandle) {
  if (myHandle == null || myHandle.isEmpty) return false;
  return RegExp('(^|\\W)@${RegExp.escape(myHandle)}(\\W|\$)', caseSensitive: false).hasMatch(body);
}

class ForumTopic {
  ForumTopic({
    required this.id,
    required this.title,
    required this.body,
    required this.tag,
    required this.author,
    required this.mine,
    required this.createdAt,
    this.replies = 0,
    this.reactions = const [],
  });

  final String id;
  final String title;
  final String body;
  final String tag;
  final String author;
  final bool mine;
  final DateTime createdAt;
  final int replies;
  final List<Reaction> reactions;

  factory ForumTopic.fromJson(Map<String, dynamic> j) => ForumTopic(
        id: j['id']?.toString() ?? '',
        title: j['title']?.toString() ?? '',
        body: j['body']?.toString() ?? '',
        tag: j['tag']?.toString() ?? 'discussione',
        author: j['author']?.toString() ?? 'Founder',
        mine: j['mine'] == true,
        createdAt: DateTime.tryParse(j['created_at']?.toString() ?? '') ?? DateTime.now(),
        replies: (j['replies'] as num?)?.toInt() ?? 0,
        reactions: Reaction.listFrom(j['reactions']),
      );
}

/// Tag del forum, come TAGS in /api/room/forum.
const forumTags = {'ask': 'Domanda', 'show': 'Mostra', 'discussione': 'Discussione'};

class ForumPost {
  ForumPost({required this.id, required this.body, required this.author, required this.mine, required this.createdAt});

  final String id;
  final String body;
  final String author;
  final bool mine;
  final DateTime createdAt;

  factory ForumPost.fromJson(Map<String, dynamic> j) => ForumPost(
        id: j['id']?.toString() ?? '',
        body: j['body']?.toString() ?? '',
        author: j['author']?.toString() ?? 'Founder',
        mine: j['mine'] == true,
        createdAt: DateTime.tryParse(j['created_at']?.toString() ?? '') ?? DateTime.now(),
      );
}

/// Annuncio della Rete: "offro" o "cerco".
class NetworkPost {
  NetworkPost({
    required this.id,
    required this.kind,
    required this.title,
    required this.body,
    required this.author,
    required this.mine,
    required this.createdAt,
    this.contact,
  });

  final String id;
  final String kind;
  final String title;
  final String body;
  final String? contact;
  final String author;
  final bool mine;
  final DateTime createdAt;

  factory NetworkPost.fromJson(Map<String, dynamic> j) => NetworkPost(
        id: j['id']?.toString() ?? '',
        kind: j['kind']?.toString() == 'cerco' ? 'cerco' : 'offro',
        title: j['title']?.toString() ?? '',
        body: j['body']?.toString() ?? '',
        contact: (j['contact']?.toString() ?? '').isEmpty ? null : j['contact'].toString(),
        author: j['author']?.toString() ?? 'Founder',
        mine: j['mine'] == true,
        createdAt: DateTime.tryParse(j['created_at']?.toString() ?? '') ?? DateTime.now(),
      );
}

class RoomEvent {
  RoomEvent({
    required this.id,
    required this.title,
    required this.description,
    required this.startsAt,
    required this.author,
    this.link,
    this.mine = false,
    this.rsvps = 0,
    this.attending = false,
  });

  final String id;
  final String title;
  final String description;
  final DateTime startsAt;
  final String author;
  final String? link;
  final bool mine;
  final int rsvps;
  final bool attending;

  RoomEvent withRsvp(bool going) => RoomEvent(
        id: id,
        title: title,
        description: description,
        startsAt: startsAt,
        author: author,
        link: link,
        mine: mine,
        rsvps: rsvps + (going == attending ? 0 : (going ? 1 : -1)),
        attending: going,
      );

  factory RoomEvent.fromJson(Map<String, dynamic> j) => RoomEvent(
        id: j['id']?.toString() ?? '',
        title: j['title']?.toString() ?? '',
        description: j['description']?.toString() ?? '',
        startsAt: DateTime.tryParse(j['starts_at']?.toString() ?? '') ?? DateTime.now(),
        author: j['author']?.toString() ?? 'Founder',
        link: (j['link']?.toString() ?? '').isEmpty ? null : j['link'].toString(),
        mine: j['mine'] == true,
        rsvps: (j['rsvps'] as num?)?.toInt() ?? 0,
        attending: j['attending'] == true,
      );
}

class TaskItem {
  TaskItem({
    required this.id,
    required this.title,
    this.status = 'todo',
    this.priority = 'med',
  });

  final String id;
  final String title;
  final String status;
  final String priority;

  bool get done => status == 'done';

  factory TaskItem.fromJson(Map<String, dynamic> j) => TaskItem(
        id: j['id']?.toString() ?? '',
        title: j['title']?.toString() ?? '',
        status: j['status']?.toString() ?? 'todo',
        priority: j['priority']?.toString() ?? 'med',
      );

  TaskItem withStatus(String s) =>
      TaskItem(id: id, title: title, status: s, priority: priority);
}

class Standup {
  Standup({
    required this.startupId,
    required this.day,
    this.done = '',
    this.todo = '',
    this.blockers = '',
  });

  final String startupId;
  final String day;
  final String done;
  final String todo;
  final String blockers;

  factory Standup.fromJson(Map<String, dynamic> j) => Standup(
        startupId: j['startup_id']?.toString() ?? '',
        day: j['day']?.toString() ?? '',
        done: j['done']?.toString() ?? '',
        todo: j['todo']?.toString() ?? '',
        blockers: j['blockers']?.toString() ?? '',
      );
}

class Streak {
  Streak({this.current = 0, this.longest = 0, this.todayDone = false, this.days = const []});

  final int current;
  final int longest;
  final bool todayDone;
  final List<String> days;

  factory Streak.fromJson(Map<String, dynamic> j) => Streak(
        current: (j['current'] as num?)?.toInt() ?? 0,
        longest: (j['longest'] as num?)?.toInt() ?? 0,
        todayDone: j['todayDone'] == true,
        days: (j['heatmap'] as List? ?? []).map((d) => d.toString()).toList(),
      );
}

class CoachTurn {
  CoachTurn({required this.role, required this.text});
  final String role; // 'user' | 'assistant'
  final String text;
}

/// Riga della classifica (GET /api/room/leaderboard).
class RankRow {
  RankRow({
    required this.rank,
    required this.owner,
    this.cents = 0,
    this.currency = 'eur',
    this.verified = false,
    this.points = 0,
    this.streak = 0,
    this.apps = 0,
    this.contributions = 0,
    this.startups = const [],
  });

  final int rank;
  final String owner;
  final int cents;
  final String currency;
  final bool verified;
  final int points;
  final int streak;
  final int apps;
  final int contributions;
  final List<String> startups;

  factory RankRow.fromJson(Map<String, dynamic> j) => RankRow(
        rank: (j['rank'] as num?)?.toInt() ?? 0,
        owner: j['owner']?.toString() ?? 'Founder',
        cents: ((j['total_cents'] ?? j['mrr_cents']) as num?)?.toInt() ?? 0,
        currency: j['currency']?.toString() ?? 'eur',
        verified: j['verified'] == true || j['mrr_verified'] == true,
        points: (j['total'] as num?)?.toInt() ?? 0,
        streak: (j['streak'] as num?)?.toInt() ?? 0,
        apps: (j['apps'] as num?)?.toInt() ?? 0,
        contributions: (j['contributions'] as num?)?.toInt() ?? 0,
        startups: (j['startups'] as List? ?? []).map((e) => e.toString()).toList(),
      );
}

/// Percorso delle task di "Oggi", come la pagina planner del web: senza
/// startup si leggono quelle "in arrivo", con una startup anche queste.
String tasksPath(String? startupId) => startupId == null
    ? '/api/room/tasks?unassigned=1'
    : '/api/room/tasks?startup_id=$startupId&include_unassigned=1';

/// Stato dell'abbonamento alla Room (GET /api/room/subscription).
class RoomSubscription {
  const RoomSubscription({
    this.active = false,
    this.status,
    this.admin = false,
    this.available = false,
    this.canManage = false,
    this.cancelAtPeriodEnd = false,
    this.currentPeriodEnd,
    this.plans = const [],
  });

  final bool active;
  final String? status;
  final bool admin;

  /// Si può già comprare (prezzi configurati su Stripe).
  final bool available;

  /// Esiste un cliente Stripe: si può aprire il portale di gestione.
  final bool canManage;
  final bool cancelAtPeriodEnd;
  final DateTime? currentPeriodEnd;
  final List<String> plans;

  /// Pagamento rifiutato: l'abbonamento esiste ma va sistemato.
  bool get paymentIssue => status == 'past_due' || status == 'unpaid';

  factory RoomSubscription.fromJson(Map<String, dynamic> j) => RoomSubscription(
        active: j['active'] == true,
        status: j['status']?.toString(),
        admin: j['admin'] == true,
        available: j['available'] == true,
        canManage: j['can_manage'] == true,
        cancelAtPeriodEnd: j['cancel_at_period_end'] == true,
        currentPeriodEnd: DateTime.tryParse(j['current_period_end']?.toString() ?? ''),
        plans: (j['plans'] as List? ?? []).map((e) => e.toString()).where(roomPlans.containsKey).toList(),
      );
}

/// Piani della Room nell'ordine della landing, con il prezzo mostrato lì.
/// Il prezzo che si paga è quello del checkout Stripe.
class RoomPlan {
  const RoomPlan(this.label, this.price, this.period);
  final String label;
  final String price;
  final String period;
}

const roomPlans = {
  'annuale': RoomPlan('Annuale', '€297', 'all’anno'),
  '6mesi': RoomPlan('6 mesi', '€147', 'ogni 6 mesi'),
  '3mesi': RoomPlan('3 mesi', '€74', 'ogni 3 mesi'),
};
