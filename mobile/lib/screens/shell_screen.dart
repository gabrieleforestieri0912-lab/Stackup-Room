import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../services/api_client.dart';
import '../state/room_state.dart';
import '../theme.dart';
import 'club_screen.dart';
import 'coach_screen.dart';
import 'today_screen.dart';
import 'you_screen.dart';

/// Contenitore con la navigazione in basso della Room:
/// Oggi, Room, Coach, Tu: stesse voci e stesso ordine della Room web.
class ShellScreen extends StatefulWidget {
  const ShellScreen({super.key});

  @override
  State<ShellScreen> createState() => _ShellScreenState();
}

class _ShellScreenState extends State<ShellScreen> with WidgetsBindingObserver {
  int _index = 0;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  // Al ritorno dal browser (checkout o portale Stripe) l'abbonamento si
  // ricontrolla: vedi RoomState.onResume.
  @override
  void didChangeAppLifecycleState(AppLifecycleState s) {
    if (s == AppLifecycleState.resumed) context.read<RoomState>().onResume();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: IndexedStack(
          index: _index,
          children: const [
            TodayScreen(),
            ClubScreen(),
            CoachScreen(),
            YouScreen(),
          ],
        ),
      ),
      bottomNavigationBar: DecoratedBox(
        decoration: const BoxDecoration(
          border: Border(top: BorderSide(color: RoomTheme.hairline)),
        ),
        child: BottomNavigationBar(
        currentIndex: _index,
        onTap: (i) => setState(() => _index = i),
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.event_note_outlined), label: 'Oggi'),
          BottomNavigationBarItem(icon: Icon(Icons.group_outlined), label: 'Room'),
          BottomNavigationBarItem(icon: Icon(Icons.auto_awesome_outlined), label: 'Coach'),
          BottomNavigationBarItem(icon: Icon(Icons.person_outline), label: 'Tu'),
        ],
        ),
      ),
    );
  }
}

/// Helper per mostrare errori come SnackBar.
void showApiError(BuildContext context, Object e) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(content: Text(e.toString())));
}

ApiClient apiOf(BuildContext context) => context.read<ApiClient>();
