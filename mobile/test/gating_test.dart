import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';
import 'package:stackup_room_mobile/models/models.dart';
import 'package:stackup_room_mobile/screens/club_screen.dart';
import 'package:stackup_room_mobile/screens/community/community_common.dart';
import 'package:stackup_room_mobile/services/api_client.dart';
import 'package:stackup_room_mobile/state/room_state.dart';
import 'package:stackup_room_mobile/theme.dart';

import 'helpers/fake_api.dart';

// Allineamento con /room/community: sezioni, blocco graduato, abbonamenti.
void main() {
  group('tasksPath (come la pagina planner del web)', () {
    test('senza startup legge le task in arrivo', () {
      expect(tasksPath(null), '/api/room/tasks?unassigned=1');
    });
    test('con una startup include anche quelle senza startup', () {
      expect(tasksPath('abc'), '/api/room/tasks?startup_id=abc&include_unassigned=1');
    });
  });

  group('abbonamento', () {
    test('legge stato, piani validi e problemi di pagamento', () {
      final s = RoomSubscription.fromJson({
        'active': false,
        'status': 'past_due',
        'available': true,
        'can_manage': true,
        'plans': ['annuale', 'boh', '3mesi'],
      });
      expect(s.paymentIssue, isTrue);
      expect(s.plans, ['annuale', '3mesi']);
      expect(s.canManage, isTrue);
      expect(RoomSubscription.fromJson({}).active, isFalse);
    });
  });

  group('chat', () {
    test('reazioni ottimistiche: aggiungi, togli, conta', () {
      var r = toggleReaction(const [], '🔥');
      expect(r.single.count, 1);
      expect(r.single.mine, isTrue);
      r = toggleReaction(r, '🔥');
      expect(r, isEmpty);
      r = toggleReaction(const [Reaction('🚀', 2, false)], '🚀');
      expect((r.single.count, r.single.mine), (3, true));
    });

    test('raggruppa lo stesso autore entro 5 minuti', () {
      ChatMessage m(String a, int min) =>
          ChatMessage(id: '$a$min', body: 'x', author: a, mine: false, createdAt: DateTime(2026, 12, 12, 10, min));
      expect(isGroupedWith(m('@a', 0), m('@a', 4)), isTrue);
      expect(isGroupedWith(m('@a', 0), m('@a', 6)), isFalse);
      expect(isGroupedWith(m('@a', 0), m('@b', 1)), isFalse);
    });

    test('separatori di giorno e menzioni', () {
      final now = DateTime(2026, 12, 12, 12);
      expect(dayLabel(DateTime(2026, 12, 12, 8), now), 'Oggi');
      expect(dayLabel(DateTime(2026, 12, 11, 8), now), 'Ieri');
      expect(dayLabel(DateTime(2026, 12, 1, 8), now), '01/12/2026');
      expect(mentionsMe('ciao @Ada_lov come va', 'ada_lov'), isTrue);
      expect(mentionsMe('ciao @ada_lovelace', 'ada_lov'), isFalse);
    });

    test('le emoji nel testo vengono tolte, come sul web', () {
      expect(stripEmoji('Lanciato 🚀 oggi 👍🏽'), 'Lanciato oggi');
    });

    test('RSVP ottimistico aggiorna i partecipanti', () {
      final e = RoomEvent(id: 'e', title: 'Demo', description: '', startsAt: DateTime(2027), author: 'x', rsvps: 3);
      expect(e.withRsvp(true).rsvps, 4);
      expect(e.withRsvp(true).withRsvp(false).rsvps, 3);
    });
  });

  Widget club(ApiClient api, RoomSubscription? sub) {
    final state = RoomState(api)..subscription = sub;
    return MultiProvider(
      providers: [
        Provider<ApiClient>.value(value: api),
        ChangeNotifierProvider<RoomState>.value(value: state),
      ],
      child: MaterialApp(theme: RoomTheme.theme, home: const Scaffold(body: ClubScreen())),
    );
  }

  const free = RoomSubscription(available: true, plans: ['annuale', '6mesi', '3mesi']);

  testWidgets('cinque sezioni come sul web', (tester) async {
    await tester.pumpWidget(club(FakeApi({}), free));
    for (final l in ['Chat', 'Stanze', 'Classifiche', 'Rete', 'Eventi']) {
      expect(find.text(l), findsOneWidget);
    }
    expect(find.text('Chat live'), findsOneWidget);
  });

  testWidgets('chi non è abbonato: chat d’esempio bloccata, nessuna richiesta alla chat vera', (tester) async {
    final api = FakeApi({});
    await tester.pumpWidget(club(api, free));
    await tester.pump();
    expect(find.text('Solo abbonati'), findsOneWidget);
    expect(find.text('Abbonati per scrivere in #generale'), findsOneWidget);
    expect(find.byType(TextField), findsNothing);
    expect(find.bySemanticsLabel(RegExp('Lanciato il piano')), findsNothing);
    expect(api.calls.where((c) => c.$2.startsWith('/api/room/chat')), isEmpty);
  });

  testWidgets('"Abbonati" apre i piani con i prezzi e avvia il checkout del piano scelto', (tester) async {
    final api = FakeApi({'/api/room/subscription/checkout': ApiException('Gli abbonamenti non sono ancora attivi.', status: 503)});
    await tester.pumpWidget(club(api, free));
    await tester.tap(find.widgetWithText(FilledButton, 'Abbonati'));
    await tester.pumpAndSettle();
    expect(find.text('€297'), findsOneWidget);
    expect(find.text('€147'), findsOneWidget);
    expect(find.text('€74'), findsOneWidget);
    await tester.tap(find.text('6 mesi'));
    await tester.pump();
    await tester.tap(find.text('Continua con 6 mesi'));
    await tester.pumpAndSettle();
    final call = api.calls.firstWhere((c) => c.$2 == '/api/room/subscription/checkout');
    expect(call.$3, {'plan': '6mesi'});
    // Errore del server mostrato all'utente.
    expect(find.text('Gli abbonamenti non sono ancora attivi.'), findsOneWidget);
  });

  testWidgets('senza prezzi configurati niente pagamento', (tester) async {
    await tester.pumpWidget(club(FakeApi({}), const RoomSubscription()));
    expect(find.text('Gli abbonamenti apriranno a breve'), findsOneWidget);
    expect(find.widgetWithText(FilledButton, 'Abbonati'), findsNothing);
  });

  testWidgets('eventi visibili ma "Partecipa" bloccato per chi non è abbonato', (tester) async {
    final api = FakeApi({
      '/api/room/events': {
        'locked': true,
        'events': [
          {'id': 'e1', 'title': 'Demo day', 'description': '', 'starts_at': '2027-01-10T18:00:00Z', 'link': null, 'author': 'Founder della Room', 'rsvps': 23},
        ],
      },
    });
    await tester.pumpWidget(club(api, free));
    await tester.tap(find.text('Eventi'));
    await tester.pumpAndSettle();
    expect(find.text('Demo day'), findsOneWidget);
    expect(find.textContaining('23 partecipanti'), findsOneWidget);
    expect(find.text('Partecipazione e proposte sono riservate agli abbonati.'), findsNothing);
    await tester.tap(find.widgetWithText(OutlinedButton, 'Partecipa'));
    await tester.pumpAndSettle();
    // Niente RSVP inviato: si aprono i piani.
    expect(api.calls.where((c) => c.$1 == 'PUT'), isEmpty);
    expect(find.text('€297'), findsOneWidget);
  });

  testWidgets('abbonato: chat vera, raggruppata, con reazioni', (tester) async {
    final api = FakeApi({
      '/api/room/chat': {
        'messages': [
          {'id': '1', 'body': 'Primo', 'author': '@marta', 'created_at': '2026-12-12T10:00:00Z', 'reactions': [{'emoji': '🔥', 'count': 2, 'mine': false}]},
          {'id': '2', 'body': 'Secondo', 'author': '@marta', 'created_at': '2026-12-12T10:01:00Z'},
        ],
      },
    });
    await tester.pumpWidget(club(api, const RoomSubscription(active: true)));
    await tester.pump();
    await tester.pump();
    expect(find.text('Primo'), findsOneWidget);
    expect(find.text('Secondo'), findsOneWidget);
    // Stesso autore entro 5 minuti: il nome compare una volta sola.
    expect(find.text('@marta'), findsOneWidget);
    expect(find.text('🔥 2'), findsOneWidget);
    expect(find.text('Solo abbonati'), findsNothing);
    // Il server, dopo la reazione, conta anche la mia.
    api.routes['/api/room/chat'] = {
      'messages': [
        {'id': '1', 'body': 'Primo', 'author': '@marta', 'created_at': '2026-12-12T10:00:00Z', 'reactions': [{'emoji': '🔥', 'count': 3, 'mine': true}]},
        {'id': '2', 'body': 'Secondo', 'author': '@marta', 'created_at': '2026-12-12T10:01:00Z'},
      ],
    };
    await tester.tap(find.text('🔥 2'));
    await tester.pump();
    await tester.pump();
    expect(find.text('🔥 3'), findsOneWidget);
    expect(api.calls.any((c) => c.$2 == '/api/room/chat/1' && (c.$3 as Map)['emoji'] == '🔥'), isTrue);
    // Ferma il polling della chat prima della fine del test.
    await tester.pumpWidget(const SizedBox());
  });
}
