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

class ChatMessage {
  ChatMessage({
    required this.id,
    required this.body,
    required this.author,
    required this.mine,
    required this.createdAt,
    this.replyAuthor,
    this.replyBody,
  });

  final String id;
  final String body;
  final String author;
  final bool mine;
  final DateTime createdAt;
  final String? replyAuthor;
  final String? replyBody;

  factory ChatMessage.fromJson(Map<String, dynamic> j) {
    final reply = j['reply'] as Map<String, dynamic>?;
    // Il server marca `hidden` le anteprime di autori bloccati: non mostrarle.
    final showReply = reply != null && reply['hidden'] != true;
    return ChatMessage(
      id: j['id']?.toString() ?? '',
      body: j['body']?.toString() ?? '',
      author: j['author']?.toString() ?? 'Founder',
      mine: j['mine'] == true,
      createdAt: DateTime.tryParse(j['created_at']?.toString() ?? '') ??
          DateTime.now(),
      replyAuthor: showReply ? reply['author'] as String? : null,
      replyBody: showReply ? reply['body'] as String? : null,
    );
  }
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
  const RoomSubscription({this.active = false, this.status});

  final bool active;
  final String? status;

  /// Pagamento rifiutato: l'abbonamento esiste ma va sistemato dal sito.
  bool get paymentIssue => status == 'past_due' || status == 'unpaid';

  factory RoomSubscription.fromJson(Map<String, dynamic> j) => RoomSubscription(
        active: j['active'] == true,
        status: j['status']?.toString(),
      );
}
