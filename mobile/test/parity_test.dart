import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:stackup_room_mobile/models/models.dart';
import 'package:stackup_room_mobile/screens/club_screen.dart';
import 'package:stackup_room_mobile/theme.dart';
import 'package:stackup_room_mobile/widgets/common.dart';

// Allineamento con la web app: stesse regole di src/lib/avatar.ts,
// RanksTab.tsx e delle API della Room.
void main() {
  group('initialsOf (come initials() del web)', () {
    test('due parole: prima e ultima iniziale', () {
      expect(initialsOf('Gabriele Forestieri'), 'GF');
      expect(initialsOf('Anna Maria Rossi'), 'AR');
    });
    test('una parola: prime due lettere', () => expect(initialsOf('luca'), 'LU'));
    test('vuoto: U', () => expect(initialsOf('  '), 'U'));
  });

  test('euros formatta come money() it-IT, senza decimali', () {
    expect(euros(0), '€0');
    expect(euros(123456), '€1.235');
    expect(euros(100000000), '€1.000.000');
  });

  test('utcDay usa la data UTC come il server', () {
    final t = DateTime.utc(2026, 12, 11, 23, 30);
    expect(utcDay(t), '2026-12-11');
  });

  group('modelli', () {
    test('ChatMessage nasconde le risposte ad autori bloccati', () {
      final m = ChatMessage.fromJson({
        'id': '1',
        'body': 'ciao',
        'created_at': '2026-12-11T10:00:00Z',
        'reply': {'author': 'x', 'body': 'y', 'hidden': true},
      });
      expect(m.replyAuthor, isNull);
      expect(m.replyBody, isNull);
    });

    test('Startup legge archived', () {
      expect(Startup.fromJson({'id': 'a', 'name': 'A', 'archived': true}).archived, isTrue);
      expect(Startup.fromJson({'id': 'a', 'name': 'A'}).archived, isFalse);
    });

    test('RankRow legge ricavi e punti', () {
      final rev = RankRow.fromJson({'rank': 1, 'owner': '@a', 'total_cents': 5000, 'verified': true, 'startups': ['X']});
      expect(rev.cents, 5000);
      expect(rev.verified, isTrue);
      expect(rev.startups, ['X']);
      final pts = RankRow.fromJson({'rank': 2, 'owner': '@b', 'total': 42, 'mrr_verified': false});
      expect(pts.points, 42);
      expect(pts.verified, isFalse);
    });
  });

  testWidgets('PageTitle e SectionCard usano etichette in sentence case', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        theme: RoomTheme.theme,
        home: const Scaffold(
          body: Column(
            children: [
              PageTitle('Coach'),
              SectionCard(kicker: 'Task di oggi', child: SizedBox()),
            ],
          ),
        ),
      ),
    );
    expect(find.text('Task di oggi'), findsOneWidget);
    expect(find.text('TASK DI OGGI'), findsNothing);
  });
}
