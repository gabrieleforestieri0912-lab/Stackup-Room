import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../state/room_state.dart';
import '../theme.dart';
import '../widgets/common.dart';
import 'onboarding_screen.dart';
import 'shell_screen.dart';

/// Dopo il login: carica profilo, startup, streak e abbonamento, poi apre
/// l'onboarding se non è ancora completato, altrimenti la Room.
class RoomGate extends StatefulWidget {
  const RoomGate({super.key});

  @override
  State<RoomGate> createState() => _RoomGateState();
}

class _RoomGateState extends State<RoomGate> {
  @override
  void initState() {
    super.initState();
    final state = context.read<RoomState>();
    state.reset();
    WidgetsBinding.instance.addPostFrameCallback((_) => state.load());
  }

  @override
  Widget build(BuildContext context) {
    final state = context.watch<RoomState>();
    if (!state.loaded) {
      return const Scaffold(
        backgroundColor: RoomTheme.bg,
        body: Center(child: CircularProgressIndicator(color: RoomTheme.room)),
      );
    }
    if (state.profile.isEmpty && state.error != null) {
      return Scaffold(
        backgroundColor: RoomTheme.bg,
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                EmptyState(icon: Icons.wifi_off_outlined, text: state.error!),
                const SizedBox(height: 12),
                FilledButton(onPressed: state.load, child: const Text('Riprova')),
              ],
            ),
          ),
        ),
      );
    }
    if (!state.onboardingCompleted) {
      return OnboardingScreen(onDone: state.load);
    }
    return const ShellScreen();
  }
}
