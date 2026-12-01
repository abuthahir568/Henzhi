import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'screens/home_feed_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp();
  runApp(const NattuKozhiSandhaiApp());
}

class NattuKozhiSandhaiApp extends StatelessWidget {
  const NattuKozhiSandhaiApp({super.key});

  @override
  Widget build(BuildContext context) {
    final baseTextTheme = GoogleFonts.notoSansTamilTextTheme();

    return MaterialApp(
      title: 'நாட்டுக்கோழி சந்தை - Nattu Kozhi Sandhai',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFFB91C1C),
          primary: const Color(0xFFB91C1C),
          secondary: const Color(0xFFD97706),
          surface: const Color(0xFFFAF9F6),
        ),
        textTheme: baseTextTheme,
        scaffoldBackgroundColor: const Color(0xFFFAF9F6),
      ),
      home: const HomeFeedScreen(),
    );
  }
}
