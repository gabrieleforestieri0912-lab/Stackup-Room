import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';
import 'package:stackup_room_mobile/models/models.dart';
import 'package:stackup_room_mobile/screens/club_screen.dart';
import 'package:stackup_room_mobile/services/api_client.dart';
import 'package:stackup_room_mobile/state/room_state.dart';
import 'package:stackup_room_mobile/theme.dart';

// Allineamento con il web: task senza startup e blocco graduato della Room.
void main() {
  group('tasksPath (come la pagina planner del web)', () {
    test('senza startup legge le task in arrivo', () {
      expect(tasksPath(null), '/api/room/tasks?unassigned=1');
    });
    test('con una startup include anche quelle senza startup', () {
      expect(tasksPath('abc'), '/api/room/tasks?startup_id=abc&include_unassigned=1');
    });
  });

  test('RoomSubscription legge stato e problemi di pagamento', () {
    expect(RoomSubscription.fromJson({'active': true}).active, isTrue);
    expect(RoomSubscription.fromJson({}).active, isFalse);
    expect(RoomSubscription.fromJson({'active': false, 'status': 'past_due'}).paymentIssue, isTrue);
  });

  Widget club(RoomSubscription? sub) {
    final api = ApiClient();
    final state = RoomState(api)..subscription = sub;
    return MultiProvider(
      providers: [
        Provider<ApiClient>.value(value: api),
        ChangeNotifierProvider<RoomState>.value(value: state),
      ],
      child: MaterialApp(theme: RoomTheme.theme, home: const Scaffold(body: ClubScreen())),
    );
  }

  testWidgets('chi non è abbonato vede la chat d’esempio bloccata e la barra', (tester) async {
    await tester.pumpWidget(club(const RoomSubscription()));
    await tester.pump();
    expect(find.text('Solo abbonati'), findsOneWidget);
    expect(find.text('Abbonati per scrivere in #generale'), findsOneWidget);
    expect(find.text('Entra nella Room'), findsOneWidget);
    // Nessun campo di testo: dalla versione bloccata non si scrive.
    expect(find.byType(TextField), findsNothing);
    // L'anteprima non è leggibile dagli screen reader.
    expect(find.bySemanticsLabel(RegExp('Lanciato il piano')), findsNothing);
  });

  testWidgets('pagamento rifiutato: la barra lo dice', (tester) async {
    await tester.pumpWidget(club(const RoomSubscription(status: 'past_due')));
    await tester.pump();
    expect(find.text('Pagamento non riuscito'), findsOneWidget);
  });

  testWidgets('finché lo stato non è noto non mostra nulla di bloccato', (tester) async {
    await tester.pumpWidget(club(null));
    expect(find.text('Solo abbonati'), findsNothing);
    expect(find.byType(CircularProgressIndicator), findsOneWidget);
  });
}
