import 'package:material_ui/material_ui.dart';

import '../models/models.dart';
import '../services/api_client.dart';

/// Stato condiviso della Room: profilo, startup e streak.
class RoomState extends ChangeNotifier {
  RoomState(this.api);

  final ApiClient api;

  List<Startup> startups = [];
  String? startupId;
  Map<String, dynamic> profile = {};
  Streak streak = Streak();

  /// null finché non si sa: la sezione Room aspetta prima di decidere.
  RoomSubscription? subscription;
  bool loading = false;
  String? error;

  Startup? get activeStartup {
    for (final s in startups) {
      if (s.id == startupId) return s;
    }
    return startups.isEmpty ? null : startups.first;
  }

  String get displayName {
    final n = profile['name']?.toString().trim() ?? '';
    if (n.isNotEmpty) return n;
    return 'founder';
  }

  /// Primo nome, come il saluto del planner web.
  String get firstName {
    final n = displayName.split(RegExp(r'\s+')).first;
    return n.isEmpty ? 'founder' : n;
  }

  Future<void> load() async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      final s = await api.get('/api/room/startups');
      startups = (s['startups'] as List? ?? [])
          .whereType<Map<String, dynamic>>()
          .map(Startup.fromJson)
          .where((s) => !s.archived)
          .toList();
      if (startupId == null || !startups.any((x) => x.id == startupId)) {
        startupId = startups.isEmpty ? null : startups.first.id;
      }
      final p = await api.get('/api/room/profile');
      profile = (p['profile'] as Map<String, dynamic>?) ?? {};
      await Future.wait([refreshStreak(), refreshSubscription()]);
    } catch (e) {
      error = e.toString();
    }
    loading = false;
    notifyListeners();
  }

  void selectStartup(String? id) {
    startupId = id;
    notifyListeners();
  }

  Future<void> refreshStreak() async {
    try {
      final s = await api.get('/api/room/streak');
      streak = Streak.fromJson(s);
      notifyListeners();
    } catch (_) {
      // streak non critico
    }
  }

  /// Community e classifiche complete sono per gli abbonati (come sul web).
  /// In caso di errore di rete si mostra la versione bloccata: il server
  /// resta comunque l'unico a decidere chi vede cosa.
  Future<void> refreshSubscription() async {
    try {
      final j = await api.get('/api/room/subscription');
      subscription = RoomSubscription.fromJson(j);
    } catch (_) {
      subscription = const RoomSubscription();
    }
    notifyListeners();
  }

  Future<void> markShipped() async {
    await api.post('/api/room/streak', {'startup_id': startupId});
    await refreshStreak();
  }

  Future<void> saveProfile(Map<String, dynamic> patch) async {
    final j = await api.patch('/api/room/profile', patch);
    profile = (j['profile'] as Map<String, dynamic>?) ?? {...profile, ...patch};
    notifyListeners();
  }
}
