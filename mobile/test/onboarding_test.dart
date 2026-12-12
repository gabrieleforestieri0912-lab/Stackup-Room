import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';
import 'package:stackup_room_mobile/data/onboarding.dart';
import 'package:stackup_room_mobile/screens/onboarding_screen.dart';
import 'package:stackup_room_mobile/screens/room_gate.dart';
import 'package:stackup_room_mobile/services/api_client.dart';
import 'package:stackup_room_mobile/services/auth_service.dart';
import 'package:stackup_room_mobile/state/room_state.dart';
import 'package:stackup_room_mobile/theme.dart';

import 'helpers/fake_api.dart';

// Onboarding dell'app: stesse regole e stesso payload di src/app/onboarding.
void main() {
  group('regole (come il sito)', () {
    test('extractDomain e deriveName', () {
      expect(extractDomain('https://www.Mia-App.it/prezzi'), 'mia-app.it');
      expect(extractDomain('esempio.com'), 'esempio.com');
      expect(extractDomain('non valido'), isNull);
      expect(deriveName('mia-app.it'), 'Mia App');
    });

    test('16 anni compiuti', () {
      final now = DateTime(2026, 12, 12);
      expect(isAdult16(DateTime(2010, 12, 12), now), isTrue);
      expect(isAdult16(DateTime(2010, 12, 13), now), isFalse);
    });

    test('il focus propone le task finché non le tocchi', () {
      final d = OnboardingDraft()..chooseFocus('sales');
      expect(d.tasks, tasksByFocus['sales']);
      d.tasksTouched = true;
      d.chooseFocus('growth');
      expect(d.tasks, tasksByFocus['sales']);
    });

    test('profilo: tutti i campi richiesti, handle valido', () {
      final d = OnboardingDraft();
      expect(d.validate(0), 'Inserisci il tuo nome.');
      d
        ..name = 'Ada'
        ..handle = 'Ad'
        ..birthDate = DateTime(1995, 4, 1)
        ..locality = 'Milano'
        ..bio = 'Costruisco prodotti.';
      expect(d.validate(0), contains('almeno 3'));
      d.handle = 'adalov';
      expect(d.validate(0), isEmpty);
      expect(d.validate(0, handleTaken: true), 'Questo handle è già in uso.');
    });

    test('GitHub facoltativo: vuoto si salta, scritto va connesso', () {
      final d = OnboardingDraft();
      expect(d.validate(2), isEmpty);
      d.github = 'octocat';
      expect(d.validate(2), contains('Connetti'));
      d.githubConnected = true;
      expect(d.validate(2), isEmpty);
    });

    test('senza startup e senza GitHub: payload con le prime task e niente obiettivo', () {
      final d = OnboardingDraft()
        ..name = 'Ada'
        ..handle = 'adalov'
        ..birthDate = DateTime(1995, 4, 1)
        ..locality = 'Milano'
        ..bio = 'Costruisco prodotti.'
        ..github = 'scritto-ma-non-connesso'
        ..chooseFocus('sales');
      final p = d.toPayload();
      expect(p['birth_date'], '1995-04-01');
      expect(p['github_username'], '');
      expect(p['startups'], isEmpty);
      expect(p['goal_title'], '');
      expect(p['tasks'], tasksByFocus['sales']);
      expect(p['goals'], 'sales');
    });

    test('con una startup: dominio pulito, url e obiettivo di default', () {
      final d = OnboardingDraft()..chooseFocus('growth');
      d.startups.first.setDomain('https://www.mia-app.it');
      d.startupStatus = 'live';
      final p = d.toPayload();
      expect(p['startups'], [
        {'name': 'Mia App', 'domain': 'mia-app.it', 'url': 'https://mia-app.it', 'tagline': ''},
      ]);
      expect(p['goal_title'], 'Mia App: crescere');
      expect(d.validate(3), isEmpty);
    });
  });

  Widget app(ApiClient api, Widget home) {
    final state = RoomState(api);
    return MultiProvider(
      providers: [
        Provider<ApiClient>.value(value: api),
        ChangeNotifierProvider<AuthService>(create: (_) => AuthService(api)),
        ChangeNotifierProvider<RoomState>.value(value: state),
      ],
      child: MaterialApp(theme: RoomTheme.theme, home: home),
    );
  }

  testWidgets('dopo il login, senza onboarding completato si apre l’onboarding', (tester) async {
    final api = FakeApi({
      '/api/room/startups': {'startups': []},
      '/api/room/profile': {'profile': {'onboarding_completed': false}},
      '/api/room/subscription': {'active': false},
    });
    await tester.pumpWidget(app(api, const RoomGate()));
    await tester.pumpAndSettle();
    expect(find.text('Configura la Room.'), findsOneWidget);
    expect(find.text('Step 1 di 7 · Profilo'), findsOneWidget);
  });

  testWidgets('onboarding completato: si entra nella Room', (tester) async {
    final api = FakeApi({
      '/api/room/startups': {'startups': []},
      '/api/room/profile': {'profile': {'onboarding_completed': true, 'name': 'Ada'}},
      '/api/room/subscription': {'active': false},
    });
    await tester.pumpWidget(app(api, const RoomGate()));
    await tester.pumpAndSettle();
    expect(find.text('Configura la Room.'), findsNothing);
    expect(find.text('Oggi'), findsWidgets);
  });

  testWidgets('flusso completo senza startup e senza GitHub', (tester) async {
    tester.view.physicalSize = const Size(1080, 2400);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.reset);
    var done = false;
    final api = FakeApi({
      '/api/room/handle': {'available': true},
      '/api/room/onboarding': {'ok': true},
    });
    await tester.pumpWidget(app(api, OnboardingScreen(onDone: () => done = true)));

    // Profilo
    await tester.enterText(find.widgetWithText(TextFormField, 'Ada Lovelace'), 'Ada');
    await tester.enterText(find.byKey(const ValueKey('ob-handle')), 'adalov');
    await tester.pump(const Duration(milliseconds: 600));
    await tester.pump();
    expect(find.text('Disponibile'), findsOneWidget);
    await tester.tap(find.text('Scegli la data'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('OK'));
    await tester.pumpAndSettle();
    await tester.enterText(find.widgetWithText(TextFormField, 'Milano, Lombardia, Italia'), 'Milano');
    await tester.enterText(find.widgetWithText(TextFormField, 'Due righe su cosa stai costruendo e cosa cerchi.'), 'Costruisco.');
    await tester.tap(find.text('Continua'));
    await tester.pumpAndSettle();

    // Startup: si prosegue senza
    expect(find.text('Step 2 di 7 · Startup'), findsOneWidget);
    await tester.tap(find.text('Continua'));
    await tester.pumpAndSettle();

    // GitHub: campo vuoto = "Salta per ora"
    expect(find.text('Salta per ora'), findsOneWidget);
    await tester.tap(find.text('Salta per ora'));
    await tester.pumpAndSettle();

    // Situazione (senza startup lo stato non è obbligatorio)
    await tester.tap(find.text('Continua'));
    await tester.pumpAndSettle();

    // Focus
    await tester.tap(find.text('Vendere'));
    await tester.pump();
    await tester.tap(find.text('Continua'));
    await tester.pumpAndSettle();

    // Prime task dal focus
    expect(find.text(tasksByFocus['sales']!.first), findsOneWidget);
    expect(find.text('Primo obiettivo'), findsNothing);
    await tester.tap(find.text('Inizia con queste 3 task'));
    await tester.pumpAndSettle();

    // Streak, poi dentro la Room
    expect(find.text('La tua streak parte oggi'), findsOneWidget);
    await tester.tap(find.text('Entra nella Room'));
    await tester.pumpAndSettle();
    expect(done, isTrue);

    final saves = api.calls.where((c) => c.$2 == '/api/room/onboarding').toList();
    expect(saves, hasLength(1));
    final body = saves.single.$3! as Map<String, dynamic>;
    expect(body['github_username'], '');
    expect(body['startups'], isEmpty);
    expect(body['tasks'], tasksByFocus['sales']);
    expect(body['handle'], 'adalov');
  });

  testWidgets('profilo incompleto: errore e si resta al passo 1', (tester) async {
    await tester.pumpWidget(app(FakeApi({}), OnboardingScreen(onDone: () {})));
    await tester.tap(find.text('Continua'));
    await tester.pump();
    expect(find.text('Inserisci il tuo nome.'), findsOneWidget);
    expect(find.text('Step 1 di 7 · Profilo'), findsOneWidget);
  });
}
