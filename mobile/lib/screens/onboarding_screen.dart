import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../data/onboarding.dart';
import '../services/api_client.dart';
import '../services/auth_service.dart';
import '../theme.dart';
import '../widgets/common.dart';

/// Onboarding della Room, gli stessi 7 passi del sito (/onboarding):
/// Profilo, Startup, GitHub (facoltativo), Situazione, Focus, Prime task, Streak.
/// L'app ci arriva da sola finché il profilo non ha `onboarding_completed`.
class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key, required this.onDone});

  /// Chiamato da "Entra nella Room", dopo il salvataggio.
  final VoidCallback onDone;

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

enum _HandleStatus { idle, checking, available, taken, invalid, error }

enum _GhStatus { idle, checking, connected, error }

class _OnboardingScreenState extends State<OnboardingScreen> {
  final d = OnboardingDraft();
  int _step = 0;
  String _error = '';
  bool _saving = false;
  bool _saved = false;

  _HandleStatus _handleStatus = _HandleStatus.idle;
  Timer? _handleTimer;
  _GhStatus _ghStatus = _GhStatus.idle;
  String _ghError = '';
  Map<String, dynamic>? _ghProfile;

  final _scroll = ScrollController();

  @override
  void dispose() {
    _handleTimer?.cancel();
    _scroll.dispose();
    super.dispose();
  }

  ApiClient get _api => context.read<ApiClient>();

  void _onHandle(String raw) {
    final h = normalizeHandleInput(raw);
    d.handle = h;
    _handleTimer?.cancel();
    if (h.length < 3) return setState(() => _handleStatus = _HandleStatus.idle);
    if (!isValidHandle(h)) return setState(() => _handleStatus = _HandleStatus.invalid);
    setState(() => _handleStatus = _HandleStatus.checking);
    // Stesso debounce del sito: si verifica quando smetti di scrivere.
    _handleTimer = Timer(const Duration(milliseconds: 500), () async {
      try {
        final j = await _api.get('/api/room/handle?handle=${Uri.encodeQueryComponent(h)}');
        if (!mounted || d.handle != h) return;
        setState(() => _handleStatus = j['available'] == true ? _HandleStatus.available : _HandleStatus.taken);
      } catch (_) {
        if (mounted && d.handle == h) setState(() => _handleStatus = _HandleStatus.error);
      }
    });
  }

  Future<void> _connectGithub() async {
    final q = d.github.trim().replaceFirst(RegExp(r'^@'), '');
    if (!isValidGithub(q)) {
      return setState(() {
        _ghStatus = _GhStatus.error;
        _ghError = 'Username non valido (lettere, numeri, trattini).';
      });
    }
    setState(() {
      _ghStatus = _GhStatus.checking;
      _ghError = '';
    });
    try {
      final j = await _api.get('/api/room/github/profile?username=${Uri.encodeQueryComponent(q)}');
      if (!mounted) return;
      setState(() {
        _ghProfile = (j['profile'] as Map<String, dynamic>?) ?? {'login': q};
        _ghStatus = _GhStatus.connected;
        d.githubConnected = true;
      });
    } on ApiException catch (e) {
      if (mounted) {
        setState(() {
          _ghStatus = _GhStatus.error;
          _ghError = e.message;
        });
      }
    }
  }

  String _validate() => d.validate(
        _step,
        handleTaken: _handleStatus == _HandleStatus.taken,
        handleChecking: _handleStatus == _HandleStatus.checking,
      );

  void _goTo(int step) {
    setState(() {
      _error = '';
      _step = step;
    });
    if (_scroll.hasClients) _scroll.jumpTo(0);
  }

  Future<bool> _save() async {
    if (_saved) return true;
    final err = _validate();
    if (err.isNotEmpty) {
      setState(() => _error = err);
      return false;
    }
    setState(() {
      _error = '';
      _saving = true;
    });
    try {
      await _api.post('/api/room/onboarding', d.toPayload());
      _saved = true;
      return true;
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
      return false;
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  Future<void> _primary() async {
    if (_step == 6) {
      if (await _save()) widget.onDone();
      return;
    }
    if (_step == 5) {
      // "Inizia con queste N task": salva e mostra la streak.
      if (await _save()) _goTo(6);
      return;
    }
    final err = _validate();
    if (err.isNotEmpty) return setState(() => _error = err);
    _goTo(_step + 1);
  }

  String get _primaryLabel {
    if (_saving) return 'Creazione...';
    if (_step == 6) return 'Entra nella Room';
    if (_step == 5) return 'Inizia con queste ${cleanTasks(d.tasks).length} task';
    if (_step == 2 && d.github.trim().isEmpty) return 'Salta per ora';
    return 'Continua';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: RoomTheme.bg,
      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: ListView(
                controller: _scroll,
                padding: const EdgeInsets.fromLTRB(20, 24, 20, 16),
                children: [
                  Center(child: Image.asset('assets/stackup.png', width: 44, height: 44)),
                  const SizedBox(height: 8),
                  const Text(
                    'Configura la Room.',
                    textAlign: TextAlign.center,
                    style: TextStyle(color: RoomTheme.text, fontSize: 20, fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(height: 16),
                  _Dots(step: _step),
                  const SizedBox(height: 8),
                  Text(
                    'Step ${_step + 1} di ${onboardingSteps.length} · ${onboardingSteps[_step]}',
                    textAlign: TextAlign.center,
                    style: const TextStyle(color: RoomTheme.textFaint, fontSize: 12),
                  ),
                  const SizedBox(height: 20),
                  if (_error.isNotEmpty) ...[
                    Semantics(
                      liveRegion: true,
                      child: Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: RoomTheme.danger.withValues(alpha: 0.1),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: RoomTheme.danger.withValues(alpha: 0.25)),
                        ),
                        child: Text(_error, style: const TextStyle(color: RoomTheme.danger, fontSize: 13)),
                      ),
                    ),
                    const SizedBox(height: 16),
                  ],
                  _stepBody(),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 16),
              child: Row(
                children: [
                  if (_step > 0 && !(_step == 6 && _saved)) ...[
                    OutlinedButton.icon(style: RoomTheme.compact, 
                      onPressed: _saving ? null : () => _goTo(_step - 1),
                      icon: const Icon(Icons.arrow_back, size: 18),
                      label: const Text('Indietro'),
                    ),
                    const SizedBox(width: 12),
                  ],
                  Expanded(
                    child: FilledButton.icon(
                      onPressed: _saving ? null : _primary,
                      icon: _saving
                          ? const SizedBox(
                              width: 16,
                              height: 16,
                              child: CircularProgressIndicator(strokeWidth: 2, color: RoomTheme.inkOnPrimary),
                            )
                          : Icon(
                              _step == 6
                                  ? Icons.local_fire_department
                                  : _step == 5
                                      ? Icons.check
                                      : Icons.arrow_forward,
                              size: 18,
                            ),
                      label: Text(_primaryLabel),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _stepBody() => switch (_step) {
        0 => _profile(),
        1 => _startups(),
        2 => _githubStep(),
        3 => _situation(),
        4 => _focus(),
        5 => _tasks(),
        _ => const _StreakIntro(),
      };

  // ---------- Passi ----------

  Widget _profile() {
    final auth = context.watch<AuthService>();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _Field(
          label: 'Nome',
          child: TextFormField(
            initialValue: d.name,
            maxLength: 80,
            textCapitalization: TextCapitalization.words,
            decoration: const InputDecoration(hintText: 'Ada Lovelace', counterText: ''),
            onChanged: (v) => d.name = v,
          ),
        ),
        _Field(
          label: 'Handle (min 3)',
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              TextFormField(
                key: const ValueKey('ob-handle'),
                initialValue: d.handle,
                autocorrect: false,
                decoration: const InputDecoration(hintText: 'adalov', prefixText: '@'),
                onChanged: _onHandle,
              ),
              const SizedBox(height: 6),
              _HandleHint(status: _handleStatus),
            ],
          ),
        ),
        _Field(
          label: 'Data di nascita (16+ anni)',
          child: OutlinedButton.icon(
            style: OutlinedButton.styleFrom(
              alignment: Alignment.centerLeft,
              minimumSize: const Size.fromHeight(48),
            ),
            onPressed: () async {
              final now = DateTime.now();
              final picked = await showDatePicker(
                context: context,
                initialDate: d.birthDate ?? DateTime(now.year - 25, 1, 1),
                firstDate: DateTime(1920),
                lastDate: now,
                helpText: 'Data di nascita',
              );
              if (picked != null) setState(() => d.birthDate = picked);
            },
            icon: const Icon(Icons.calendar_today_outlined, size: 16),
            label: Text(
              d.birthDate == null ? 'Scegli la data' : ddmmyyyy(d.birthDate!),
              style: TextStyle(color: d.birthDate == null ? RoomTheme.textFaint : RoomTheme.text),
            ),
          ),
        ),
        _Field(
          label: 'Dove ti trovi',
          child: TextFormField(
            initialValue: d.locality,
            maxLength: 120,
            textCapitalization: TextCapitalization.words,
            decoration: const InputDecoration(hintText: 'Milano, Lombardia, Italia', counterText: ''),
            onChanged: (v) => d.locality = v,
          ),
        ),
        _Field(
          label: 'Su di te',
          child: TextFormField(
            initialValue: d.bio,
            maxLength: 500,
            minLines: 3,
            maxLines: 5,
            decoration: const InputDecoration(hintText: 'Due righe su cosa stai costruendo e cosa cerchi.'),
            onChanged: (v) => setState(() => d.bio = v),
          ),
        ),
        const Divider(color: RoomTheme.hairline, height: 24),
        Row(
          children: [
            Expanded(
              child: Text(
                'Accesso con ${auth.user?.email ?? '—'}',
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(color: RoomTheme.textFaint, fontSize: 12),
              ),
            ),
            TextButton(
              onPressed: () => context.read<AuthService>().logout(),
              child: const Text('Cambia account', style: TextStyle(color: RoomTheme.textDim, fontSize: 12)),
            ),
          ],
        ),
      ],
    );
  }

  Widget _startups() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Aggiungi le tue startup (anche solo il dominio). Puoi anche proseguire senza e aggiungerle più tardi.',
          style: TextStyle(color: RoomTheme.textFaint, fontSize: 13, height: 1.4),
        ),
        const SizedBox(height: 12),
        for (var i = 0; i < d.startups.length; i++) _startupCard(i),
        OutlinedButton.icon(
          style: OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(44)),
          onPressed: () => setState(() => d.startups.add(StartupDraft())),
          icon: const Icon(Icons.add, size: 18),
          label: const Text('Aggiungi startup'),
        ),
      ],
    );
  }

  Widget _startupCard(int i) {
    final s = d.startups[i];
    final domain = extractDomain(s.domain);
    return Container(
      key: ObjectKey(s),
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(12),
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
              const Expanded(child: _Label('Dominio')),
              if (d.startups.length > 1)
                IconButton(
                  tooltip: 'Rimuovi startup ${i + 1}',
                  visualDensity: VisualDensity.compact,
                  onPressed: () => setState(() => d.startups.removeAt(i)),
                  icon: const Icon(Icons.close, size: 18, color: RoomTheme.textFaint),
                ),
            ],
          ),
          TextFormField(
            initialValue: s.domain,
            keyboardType: TextInputType.url,
            autocorrect: false,
            decoration: const InputDecoration(hintText: 'esempio.com'),
            onChanged: (v) => setState(() => s.setDomain(v)),
          ),
          if (domain != null) ...[
            const SizedBox(height: 8),
            Row(
              children: [
                ClipRRect(
                  borderRadius: BorderRadius.circular(8),
                  child: Image.network(
                    logoUrlFor(domain),
                    width: 32,
                    height: 32,
                    errorBuilder: (_, _, _) => Container(
                      width: 32,
                      height: 32,
                      alignment: Alignment.center,
                      color: RoomTheme.surface,
                      child: Text(
                        (s.name.isEmpty ? domain : s.name).substring(0, 1).toUpperCase(),
                        style: const TextStyle(color: RoomTheme.textDim, fontWeight: FontWeight.w600),
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: TextFormField(
                    key: ValueKey('name-$i-${s.autoName ? s.name : 'manual'}'),
                    initialValue: s.name,
                    maxLength: 80,
                    decoration: const InputDecoration(hintText: 'Nome startup', counterText: ''),
                    onChanged: (v) {
                      s.name = v;
                      s.autoName = false;
                    },
                  ),
                ),
              ],
            ),
          ],
          const SizedBox(height: 8),
          const _Label('Tagline'),
          TextFormField(
            initialValue: s.tagline,
            maxLength: 200,
            decoration: const InputDecoration(hintText: 'Una riga su cosa fai (facoltativa)', counterText: ''),
            onChanged: (v) => s.tagline = v,
          ),
        ],
      ),
    );
  }

  Widget _githubStep() {
    final p = _ghProfile;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const _Label('Username GitHub (facoltativo)'),
        const Text(
          'I tuoi commit riempiono il grafico delle attività. Puoi collegarlo anche dopo dal profilo.',
          style: TextStyle(color: RoomTheme.textFaint, fontSize: 13, height: 1.4),
        ),
        const SizedBox(height: 10),
        Row(
          children: [
            Expanded(
              child: TextFormField(
                initialValue: d.github,
                autocorrect: false,
                decoration: const InputDecoration(hintText: 'octocat'),
                onChanged: (v) => setState(() {
                  d.github = v.replaceAll(RegExp(r'[^a-zA-Z0-9-]'), '');
                  // Cambiare lo username richiede di riconnettere.
                  d.githubConnected = false;
                  _ghStatus = _GhStatus.idle;
                  _ghProfile = null;
                }),
              ),
            ),
            const SizedBox(width: 8),
            OutlinedButton(style: RoomTheme.compact, 
              onPressed: _ghStatus == _GhStatus.checking || d.github.trim().isEmpty ? null : _connectGithub,
              child: Text(_ghStatus == _GhStatus.checking ? 'Verifica...' : 'Connetti'),
            ),
          ],
        ),
        const SizedBox(height: 6),
        Text(
          switch (_ghStatus) {
            _GhStatus.connected => 'Connesso',
            _GhStatus.error => _ghError,
            _GhStatus.checking => 'Connessione a GitHub...',
            _GhStatus.idle => 'Inserisci lo username e premi Connetti, oppure salta',
          },
          style: TextStyle(
            fontSize: 12,
            color: switch (_ghStatus) {
              _GhStatus.connected => RoomTheme.room,
              _GhStatus.error => RoomTheme.danger,
              _ => RoomTheme.textFaint,
            },
          ),
        ),
        if (_ghStatus == _GhStatus.connected && p != null) ...[
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: RoomTheme.room.withValues(alpha: 0.05),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: RoomTheme.room.withValues(alpha: 0.35)),
            ),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 22,
                  backgroundColor: RoomTheme.room.withValues(alpha: 0.15),
                  foregroundImage: (p['avatar_url']?.toString() ?? '').isEmpty
                      ? null
                      : NetworkImage(p['avatar_url'].toString()),
                  child: Text(
                    (p['login']?.toString() ?? '?').substring(0, 1).toUpperCase(),
                    style: const TextStyle(color: RoomTheme.room),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        p['name']?.toString() ?? p['login']?.toString() ?? '',
                        style: const TextStyle(color: RoomTheme.text, fontWeight: FontWeight.w600),
                      ),
                      Text(
                        '@${p['login']} · ${p['public_repos'] ?? 0} repo · ${p['followers'] ?? 0} follower',
                        style: const TextStyle(color: RoomTheme.textFaint, fontSize: 12),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ],
    );
  }

  Widget _situation() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _Field(
          label: 'La tua situazione',
          child: DropdownButtonFormField<String>(
            initialValue: d.situation,
            isExpanded: true,
            dropdownColor: RoomTheme.card,
            items: [for (final s in situations) DropdownMenuItem(value: s, child: Text(s))],
            onChanged: (v) => setState(() => d.situation = v ?? d.situation),
          ),
        ),
        const _Label('Dove sei con la startup'),
        for (final s in startupStatuses)
          _ChoiceTile(
            choice: s,
            selected: d.startupStatus == s.id,
            onTap: () => setState(() => d.startupStatus = s.id),
          ),
        const SizedBox(height: 16),
        const _Label('Le tue skill (tocca per selezionare)'),
        Wrap(
          spacing: 6,
          runSpacing: 6,
          children: [
            for (final s in skillPresets)
              FilterChip(
                label: Text(s),
                selected: d.skills.contains(s),
                showCheckmark: false,
                selectedColor: RoomTheme.room.withValues(alpha: 0.18),
                side: BorderSide(color: d.skills.contains(s) ? RoomTheme.room : RoomTheme.border),
                labelStyle: TextStyle(
                  color: d.skills.contains(s) ? RoomTheme.roomBright : RoomTheme.textDim,
                  fontSize: 13,
                ),
                onSelected: (on) => setState(() => on ? d.skills.add(s) : d.skills.remove(s)),
              ),
          ],
        ),
      ],
    );
  }

  Widget _focus() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const _Label('Qual è il tuo focus principale'),
        for (final f in focuses)
          _ChoiceTile(
            choice: f,
            selected: d.focus == f.id,
            onTap: () => setState(() => d.chooseFocus(f.id)),
          ),
      ],
    );
  }

  Widget _tasks() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Le abbiamo preparate dal tuo focus: modificale, toglile o aggiungine altre. Completane una oggi e la streak si accende.',
          style: TextStyle(color: RoomTheme.textFaint, fontSize: 13, height: 1.4),
        ),
        const SizedBox(height: 16),
        if (d.hasStartups)
          _Field(
            label: 'Primo obiettivo',
            child: TextFormField(
              initialValue: d.goalTitle,
              maxLength: 200,
              decoration: InputDecoration(hintText: d.goalHint, counterText: ''),
              onChanged: (v) => d.goalTitle = v,
            ),
          ),
        const _Label('Prime task (min 1, max $maxTasks)'),
        for (var i = 0; i < d.tasks.length; i++)
          Padding(
            key: ValueKey('task-$i-${d.tasks.length}-${d.focus}'),
            padding: const EdgeInsets.only(bottom: 8),
            child: Row(
              children: [
                Expanded(
                  child: Semantics(
                    label: 'Task ${i + 1}',
                    child: TextFormField(
                      initialValue: d.tasks[i],
                      maxLength: 200,
                      minLines: 1,
                      maxLines: 3,
                      decoration: InputDecoration(hintText: 'Task ${i + 1}...', counterText: ''),
                      onChanged: (v) => setState(() {
                        d.tasksTouched = true;
                        d.tasks[i] = v;
                      }),
                    ),
                  ),
                ),
                if (d.tasks.length > 1)
                  IconButton(
                    tooltip: 'Rimuovi task ${i + 1}',
                    onPressed: () => setState(() {
                      d.tasksTouched = true;
                      d.tasks.removeAt(i);
                    }),
                    icon: const Icon(Icons.close, size: 18, color: RoomTheme.textFaint),
                  ),
              ],
            ),
          ),
        if (d.tasks.length < maxTasks)
          TextButton.icon(
            onPressed: () => setState(() {
              d.tasksTouched = true;
              d.tasks.add('');
            }),
            icon: const Icon(Icons.add, size: 16),
            label: const Text('Aggiungi task'),
          ),
      ],
    );
  }
}

// ---------- Pezzi riutilizzati ----------

class _Dots extends StatelessWidget {
  const _Dots({required this.step});
  final int step;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: 'Passo ${step + 1} di ${onboardingSteps.length}',
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          for (var i = 0; i < onboardingSteps.length; i++)
            AnimatedContainer(
              duration: const Duration(milliseconds: 180),
              margin: const EdgeInsets.symmetric(horizontal: 4),
              width: i == step ? 12 : 10,
              height: i == step ? 12 : 10,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: i == step
                    ? RoomTheme.roomBright
                    : i < step
                        ? RoomTheme.room.withValues(alpha: 0.6)
                        : RoomTheme.border,
              ),
            ),
        ],
      ),
    );
  }
}

class _Label extends StatelessWidget {
  const _Label(this.text);
  final String text;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 6),
        child: Text(text, style: const TextStyle(color: RoomTheme.textDim, fontSize: 13, fontWeight: FontWeight.w500)),
      );
}

class _Field extends StatelessWidget {
  const _Field({required this.label, required this.child});
  final String label;
  final Widget child;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 16),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [_Label(label), child]),
      );
}

class _HandleHint extends StatelessWidget {
  const _HandleHint({required this.status});
  final _HandleStatus status;

  @override
  Widget build(BuildContext context) {
    final (text, color) = switch (status) {
      _HandleStatus.available => ('Disponibile', RoomTheme.room),
      _HandleStatus.taken => ('Già in uso', RoomTheme.danger),
      _HandleStatus.checking => ('Verifica...', RoomTheme.textFaint),
      _HandleStatus.invalid => ('Formato non valido', RoomTheme.warning),
      _HandleStatus.error => ('Verifica non disponibile, riprova', RoomTheme.warning),
      _HandleStatus.idle => ('Almeno 3 caratteri: minuscole, numeri, _', RoomTheme.textGhost),
    };
    return Semantics(liveRegion: true, child: Text(text, style: TextStyle(color: color, fontSize: 12)));
  }
}

class _ChoiceTile extends StatelessWidget {
  const _ChoiceTile({required this.choice, required this.selected, required this.onTap});
  final Choice choice;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Semantics(
        selected: selected,
        button: true,
        child: InkWell(
          borderRadius: BorderRadius.circular(12),
          onTap: onTap,
          child: Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: selected ? RoomTheme.room.withValues(alpha: 0.08) : RoomTheme.card,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: selected ? RoomTheme.room : RoomTheme.border),
            ),
            child: Row(
              children: [
                Container(
                  width: 14,
                  height: 14,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: selected ? RoomTheme.room : Colors.transparent,
                    border: Border.all(color: selected ? RoomTheme.room : RoomTheme.textGhost, width: 2),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(choice.label, style: const TextStyle(color: RoomTheme.text, fontSize: 14, fontWeight: FontWeight.w600)),
                      Text(choice.hint, style: const TextStyle(color: RoomTheme.textFaint, fontSize: 12)),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Ultimo passo: la streak parte oggi (G1 acceso, G2-G7 spenti).
class _StreakIntro extends StatelessWidget {
  const _StreakIntro();

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        const SizedBox(height: 8),
        Container(
          width: 96,
          height: 96,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            color: RoomTheme.ember.withValues(alpha: 0.12),
          ),
          child: const Icon(Icons.local_fire_department, size: 64, color: RoomTheme.ember),
        ),
        const SizedBox(height: 16),
        const Text(
          'La tua streak parte oggi',
          style: TextStyle(color: RoomTheme.text, fontSize: 18, fontWeight: FontWeight.w600),
        ),
        const SizedBox(height: 8),
        const Text(
          'Completa un task per far contare la giornata: la streak conta i giorni in cui shippi, non quelli in cui pianifichi.',
          textAlign: TextAlign.center,
          style: TextStyle(color: RoomTheme.textDim, fontSize: 14, height: 1.4),
        ),
        const SizedBox(height: 20),
        Semantics(
          label: 'Streak dei prossimi $streakDays giorni, oggi è il giorno 1',
          child: ExcludeSemantics(
            child: Row(
              children: [
                for (var day = 1; day <= streakDays; day++)
                  Expanded(
                    child: Container(
                      margin: const EdgeInsets.symmetric(horizontal: 3),
                      padding: const EdgeInsets.symmetric(vertical: 8),
                      decoration: BoxDecoration(
                        color: day == 1 ? RoomTheme.ember.withValues(alpha: 0.1) : RoomTheme.card,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(
                          color: day == 1 ? RoomTheme.ember.withValues(alpha: 0.6) : RoomTheme.border,
                        ),
                      ),
                      child: Column(
                        children: [
                          Text(
                            'G$day',
                            style: TextStyle(
                              color: day == 1 ? RoomTheme.ember : RoomTheme.textGhost,
                              fontSize: 11,
                              fontFeatures: const [FontFeature.tabularFigures()],
                            ),
                          ),
                          const SizedBox(height: 4),
                          Icon(
                            Icons.local_fire_department,
                            size: 14,
                            color: day == 1 ? RoomTheme.ember : RoomTheme.textGhost,
                          ),
                        ],
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 20),
        const Text(
          'Fai lo standup ogni mattina, lascia che il coach pianifichi la giornata e guarda il grafico delle attività riempirsi di prove.',
          textAlign: TextAlign.center,
          style: TextStyle(color: RoomTheme.textFaint, fontSize: 12, height: 1.4),
        ),
      ],
    );
  }
}
