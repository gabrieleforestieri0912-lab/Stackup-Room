// Dati e regole dell'onboarding: copia fedele di src/lib/room/onboarding.ts
// e delle validazioni di src/app/onboarding/page.tsx, così app e sito
// chiedono le stesse cose e mandano lo stesso payload a /api/room/onboarding.

class Choice {
  const Choice(this.id, this.label, this.hint);
  final String id;
  final String label;
  final String hint;
}

/// Passi nell'ordine dei pallini: Profilo, Startup, GitHub, Situazione,
/// Focus, Prime task, Streak.
const onboardingSteps = ['Profilo', 'Startup', 'GitHub', 'Situazione', 'Focus', 'Prime task', 'Streak'];

const situations = [
  'Solo founder full-time',
  'Founder part-time',
  'Dipendente che valida un’idea',
  'Studente',
  'Freelance verso prodotto',
];

const startupStatuses = [
  Choice('idea', 'Ho solo un’idea', 'Sto ancora ragionando sul problema.'),
  Choice('build', 'Devo costruirla', 'Ho il piano, il prodotto è da fare.'),
  Choice('publish', 'Devo pubblicarla', 'Il prodotto c’è, devo lanciarlo online.'),
  Choice('market', 'Devo marketizzarla', 'È online, devo farmi trovare.'),
  Choice('clients', 'Cerco i primi clienti', 'Voglio vendere e chiudere contratti.'),
  Choice('live', 'È già lanciata', 'Funziona, ora la faccio crescere.'),
];

const focuses = [
  Choice('product', 'Costruire il prodotto', 'MVP, funzionalità, qualità.'),
  Choice('launch', 'Lanciare e validare', 'Pubblicare, feedback, prime utenze.'),
  Choice('growth', 'Crescere', 'Marketing, contenuti, community.'),
  Choice('sales', 'Vendere', 'Clienti, preventivi, partnership.'),
  Choice('scale', 'Scalare', 'Processi, automazione, team.'),
  Choice('capital', 'Raccogliere fondi', 'Investitori, crowdfunding.'),
];

const skillPresets = ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Python', 'Marketing', 'Vendite', 'Design', 'SEO'];

const maxTasks = 5;
const streakDays = 7;

const tasksByFocus = <String, List<String>>{
  'product': [
    "Scegliere l'unica funzione che la prima versione deve fare bene",
    "Mettere online una pagina con la lista d'attesa",
    'Scrivere a 3 persone che hanno il problema',
  ],
  'launch': [
    "Preparare la pagina di lancio con prezzo e invito all'azione",
    'Elencare 20 posti dove annunciare il lancio',
    'Chiedere un parere a 5 utenti dopo il lancio',
  ],
  'growth': [
    'Scegliere un solo canale da provare per 14 giorni',
    'Pubblicare un contenuto utile per chi usa il prodotto',
    'Capire da dove arrivano le iscrizioni',
  ],
  'sales': [
    'Fare la lista di 10 clienti ideali da contattare',
    'Scrivere il messaggio del primo contatto',
    'Chiedere a un utente di pagare la versione completa',
  ],
  'scale': [
    'Annotare i compiti che ripeti ogni settimana',
    'Automatizzare quello che ti ruba più tempo',
    'Scrivere la procedura di un compito da delegare',
  ],
  'capital': [
    'Mettere in una pagina i numeri chiave della startup',
    'Preparare una presentazione di 10 slide',
    'Trovare 10 investitori o bandi adatti',
  ],
};

const defaultTasks = [
  'Definire il problema e la promessa in una frase',
  'Preparare il lancio: dominio, email e pagina di attrazione',
  'Parlare con 5 utenti potenziali e annotare le obiezioni',
];

final _handleRe = RegExp(r'^[a-z0-9_]{3,24}$');
final _githubRe = RegExp(r'^[a-zA-Z0-9-]{1,39}$');

bool isValidHandle(String h) => _handleRe.hasMatch(h);
bool isValidGithub(String g) => _githubRe.hasMatch(g);

/// Handle digitato: minuscole, numeri e trattino basso, massimo 24.
String normalizeHandleInput(String raw) {
  final s = raw.toLowerCase().replaceAll(RegExp(r'[^a-z0-9_]'), '');
  return s.length > 24 ? s.substring(0, 24) : s;
}

/// Dominio pulito da un URL o da un dominio (come extractDomain di m2.ts).
String? extractDomain(String urlOrDomain) {
  final s = urlOrDomain.trim().toLowerCase();
  if (s.isEmpty) return null;
  final uri = Uri.tryParse(s.startsWith('http') ? s : 'https://$s');
  final host = uri?.host ?? '';
  if (host.isEmpty || !host.contains('.') || host.contains(' ')) return null;
  return host.replaceFirst(RegExp(r'^www\.'), '');
}

/// Nome proposto dal dominio: "mia-app.it" -> "Mia App".
String deriveName(String domain) {
  final d = extractDomain(domain);
  if (d == null) return '';
  final label = d.split('.').first.replaceAll(RegExp(r'[-_]+'), ' ').trim();
  return label.replaceAllMapped(RegExp(r'\b\w'), (m) => m.group(0)!.toUpperCase());
}

String logoUrlFor(String domain) => 'https://www.google.com/s2/favicons?domain=$domain&sz=128';

String focusLabel(String focus) =>
    focuses.firstWhere((f) => f.id == focus, orElse: () => focuses.first).label;

String defaultGoalTitle(String focus, [String startupName = '']) {
  final label = focusLabel(focus);
  final name = startupName.trim();
  return name.isEmpty ? label : '$name: ${label.toLowerCase()}';
}

List<String> cleanTasks(List<String> tasks) =>
    tasks.map((t) => t.trim()).where((t) => t.isNotEmpty).take(maxTasks).toList();

/// 16 anni compiuti alla data [now] (come isAdult16 del server).
bool isAdult16(DateTime birth, [DateTime? now]) {
  final n = now ?? DateTime.now();
  final limit = DateTime(n.year - 16, n.month, n.day);
  return !birth.isAfter(limit);
}

String isoDate(DateTime d) =>
    '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

class StartupDraft {
  String domain = '';
  String name = '';
  String tagline = '';

  /// Finché l'utente non tocca il nome, lo deriviamo dal dominio.
  bool autoName = true;

  bool get filled => domain.trim().isNotEmpty || name.trim().isNotEmpty || tagline.trim().isNotEmpty;

  void setDomain(String raw) {
    domain = raw.trim();
    if (autoName) name = deriveName(domain);
  }
}

/// Stato completo del modulo, con le stesse regole del sito.
class OnboardingDraft {
  String name = '';
  String handle = '';
  DateTime? birthDate;
  String locality = '';
  String bio = '';
  String github = '';
  bool githubConnected = false;
  String situation = situations.first;
  String startupStatus = '';
  String focus = '';
  final Set<String> skills = {};
  final List<StartupDraft> startups = [StartupDraft()];
  String goalTitle = '';
  List<String> tasks = [...defaultTasks];

  /// Finché l'utente non modifica le task, seguono il focus scelto.
  bool tasksTouched = false;

  List<StartupDraft> get filledStartups => startups.where((s) => s.filled).toList();
  bool get hasStartups => filledStartups.isNotEmpty;
  String get primaryStartupName => hasStartups ? filledStartups.first.name.trim() : '';
  String get goalHint => defaultGoalTitle(focus.isEmpty ? 'product' : focus, primaryStartupName);

  void chooseFocus(String id) {
    focus = id;
    if (!tasksTouched) tasks = [...(tasksByFocus[id] ?? defaultTasks)];
  }

  /// Messaggio d'errore del passo [step] (indice in [onboardingSteps]),
  /// stringa vuota se si può proseguire. [handleTaken] viene dal server.
  String validate(int step, {bool handleTaken = false, bool handleChecking = false}) {
    switch (step) {
      case 0:
        if (name.trim().isEmpty) return 'Inserisci il tuo nome.';
        if (handle.length < 3) return "L'handle deve avere almeno 3 caratteri.";
        if (!isValidHandle(handle)) return 'Handle: 3-24 caratteri (minuscole, numeri, _).';
        if (handleTaken) return 'Questo handle è già in uso.';
        if (handleChecking) return "Attendi la verifica dell'handle...";
        if (birthDate == null) return 'Inserisci la data di nascita (16+ anni).';
        if (!isAdult16(birthDate!)) return 'Devi avere almeno 16 anni.';
        if (locality.trim().isEmpty) return 'Inserisci la tua località.';
        if (bio.trim().isEmpty) return 'Scrivi qualcosa su di te (bio).';
        return '';
      case 1:
        for (final s in filledStartups) {
          if (extractDomain(s.domain) == null) return 'Dominio non valido (es. esempio.com).';
          if (s.name.trim().isEmpty) return 'Inserisci il nome della startup.';
        }
        return '';
      case 2:
        if (github.trim().isNotEmpty && !githubConnected) {
          return 'Premi Connetti per verificare lo username, oppure lascia il campo vuoto.';
        }
        return '';
      case 3:
        if (hasStartups && startupStatus.isEmpty) return 'Scegli dove sei con la startup.';
        return '';
      case 4:
        if (focus.isEmpty) return 'Scegli il tuo focus principale.';
        return '';
      case 5:
        if (cleanTasks(tasks).isEmpty) return 'Aggiungi almeno una task iniziale.';
        return '';
    }
    return '';
  }

  /// Corpo di POST /api/room/onboarding, identico a quello del sito.
  Map<String, dynamic> toPayload() => {
        'name': name.trim(),
        'handle': handle,
        'birth_date': birthDate == null ? '' : isoDate(birthDate!),
        'locality': locality.trim(),
        'bio': bio.trim(),
        'github_username': githubConnected ? github.trim() : '',
        'avatar_url': '',
        'situation': situation,
        'goals': focus,
        'skills': skills.toList(),
        'startup_status': startupStatus,
        'startups': [
          for (final s in filledStartups)
            () {
              final domain = extractDomain(s.domain) ?? '';
              return {
                'name': s.name.trim(),
                'domain': domain,
                'url': domain.isEmpty ? '' : 'https://$domain',
                'tagline': s.tagline.trim(),
              };
            }(),
        ],
        'goal_title': hasStartups ? (goalTitle.trim().isEmpty ? goalHint : goalTitle.trim()) : '',
        'tasks': cleanTasks(tasks),
      };
}
