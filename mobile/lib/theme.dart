import 'package:material_ui/material_ui.dart';

/// Tema scuro della Room, allineato ai token web (src/app/globals.css e
/// src/app/room/ui.tsx): arancione per azioni e navigazione, ember/gold solo per
/// streak e classifiche.
class RoomTheme {
  static const Color bg = Color(0xFF05070B);

  /// I pulsanti del tema sono a tutta larghezza: questa variante serve
  /// quando stanno in una riga accanto ad altro.
  static const ButtonStyle compact = ButtonStyle(
    minimumSize: WidgetStatePropertyAll(Size(64, 40)),
  );
  static const Color surface = Color(0xFF0A0B0E);
  static const Color card = Color(0xFF0A0B0E);
  static const Color border = Color(0xFF27272A);
  /// Bordo hairline delle card (bianco al 7%, come `border-white/[0.07]`).
  static const Color hairline = Color(0x12FFFFFF);
  static const Color room = Color(0xFFFF6900);
  static const Color roomBright = Color(0xFFFFB86A);
  static const Color roomDeep = Color(0xFFCA3500);
  static const Color inkOnPrimary = Color(0xFF0B0D12);
  static const Color ember = Color(0xFFFF8A3D);
  static const Color gold = Color(0xFFFFC94D);
  static const Color silver = Color(0xFFD4D4D8);
  static const Color bronze = Color(0xFFCD7F32);
  static const Color text = Color(0xFFF4F4F5);
  static const Color textDim = Color(0xFFA1A1AA);
  static const Color textFaint = Color(0xFF71717A);
  static const Color textGhost = Color(0xFF52525B);
  static const Color danger = Color(0xFFF87171);
  static const Color warning = Color(0xFFFACC15);

  static ThemeData get theme => ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        scaffoldBackgroundColor: bg,
        textTheme: const TextTheme().apply(
          bodyColor: text,
          displayColor: text,
        ),
        colorScheme: const ColorScheme.dark(
          primary: room,
          secondary: roomBright,
          surface: bg,
          error: danger,
        ),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: const Color(0x66000000),
          hintStyle: const TextStyle(color: textFaint),
          contentPadding:
              const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(10),
            borderSide: const BorderSide(color: Color(0x1AFFFFFF)),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(10),
            borderSide: const BorderSide(color: Color(0x1AFFFFFF)),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(10),
            borderSide: BorderSide(color: room.withValues(alpha: 0.7)),
          ),
        ),
        filledButtonTheme: FilledButtonThemeData(
          style: FilledButton.styleFrom(
            backgroundColor: room,
            foregroundColor: inkOnPrimary,
            disabledBackgroundColor: room.withValues(alpha: 0.35),
            disabledForegroundColor: inkOnPrimary,
            minimumSize: const Size.fromHeight(44),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(10),
            ),
            textStyle: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
          ),
        ),
        outlinedButtonTheme: OutlinedButtonThemeData(
          style: OutlinedButton.styleFrom(
            foregroundColor: text,
            backgroundColor: const Color(0x0AFFFFFF),
            side: const BorderSide(color: Color(0x1AFFFFFF)),
            minimumSize: const Size.fromHeight(44),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(10),
            ),
            textStyle: const TextStyle(fontWeight: FontWeight.w500, fontSize: 14),
          ),
        ),
        switchTheme: SwitchThemeData(
          thumbColor: WidgetStateProperty.all(room),
          trackColor: WidgetStateProperty.resolveWith(
            (states) => states.contains(WidgetState.selected)
                ? room.withValues(alpha: 0.4)
                : border,
          ),
        ),
        bottomNavigationBarTheme: const BottomNavigationBarThemeData(
          backgroundColor: surface,
          selectedItemColor: roomBright,
          unselectedItemColor: textFaint,
          selectedLabelStyle: TextStyle(fontSize: 11, fontWeight: FontWeight.w500),
          unselectedLabelStyle: TextStyle(fontSize: 11, fontWeight: FontWeight.w500),
          type: BottomNavigationBarType.fixed,
          elevation: 0,
        ),
        dividerColor: hairline,
        // Selettori a segmenti come quelli del sito: scelta attiva su
        // superficie appena più chiara, niente riempimento arancione.
        segmentedButtonTheme: SegmentedButtonThemeData(
          style: SegmentedButton.styleFrom(
            selectedBackgroundColor: const Color(0x14FFFFFF),
            selectedForegroundColor: text,
            foregroundColor: textFaint,
            side: const BorderSide(color: Color(0x1AFFFFFF)),
          ),
        ),
        tabBarTheme: const TabBarThemeData(
          labelColor: text,
          unselectedLabelColor: textFaint,
          indicatorColor: room,
          dividerColor: hairline,
          labelStyle: TextStyle(fontSize: 14, fontWeight: FontWeight.w500),
          unselectedLabelStyle: TextStyle(fontSize: 14, fontWeight: FontWeight.w500),
        ),
        snackBarTheme: const SnackBarThemeData(
          backgroundColor: Color(0xFF18181B),
          contentTextStyle: TextStyle(color: text),
          behavior: SnackBarBehavior.floating,
        ),
      );
}
