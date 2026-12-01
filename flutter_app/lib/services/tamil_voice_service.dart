import 'package:flutter/foundation.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:speech_to_text/speech_to_text.dart';

class TamilVoiceService {
  static const String tamilIndiaLocaleId = 'ta-IN';

  final SpeechToText _speech = SpeechToText();
  bool _isInitialized = false;
  String _resolvedLocaleId = tamilIndiaLocaleId;

  bool get isListening => _speech.isListening;

  Future<bool> initialize({
    void Function(String status)? onStatus,
    void Function(String errorMessage)? onError,
  }) async {
    final micStatus = await Permission.microphone.request();
    if (!micStatus.isGranted) {
      onError?.call(
        'மைக்ரோஃபோன் அனுமதி தேவை (Microphone permission is required)',
      );
      return false;
    }

    if (!_isInitialized) {
      _isInitialized = await _speech.initialize(
        onStatus: (status) => onStatus?.call(status),
        onError: (error) => onError?.call(error.errorMsg),
        debugLogging: kDebugMode,
      );

      if (_isInitialized) {
        final locales = await _speech.locales();
        final tamilMatch = locales.where(
          (l) =>
              l.localeId.toLowerCase() == 'ta-in' ||
              l.localeId.toLowerCase() == 'ta_in' ||
              l.localeId.toLowerCase().startsWith('ta'),
        );
        if (tamilMatch.isNotEmpty) {
          _resolvedLocaleId = tamilMatch.first.localeId;
        } else {
          _resolvedLocaleId = tamilIndiaLocaleId;
        }
      }
    }

    return _isInitialized;
  }

  Future<void> startListening({
    required void Function(String recognizedText, bool isFinal) onResult,
    void Function(String status)? onStatus,
    void Function(String errorMessage)? onError,
  }) async {
    final ready = await initialize(onStatus: onStatus, onError: onError);
    if (!ready) return;

    await _speech.listen(
      localeId: _resolvedLocaleId, // Configured specifically for ta-IN (Tamil - India)
      listenOptions: SpeechListenOptions(
        listenMode: ListenMode.dictation,
        partialResults: true,
        cancelOnError: true,
      ),
      listenFor: const Duration(seconds: 30),
      pauseFor: const Duration(seconds: 4),
      onResult: (result) {
        onResult(result.recognizedWords, result.finalResult);
      },
    );
  }

  Future<void> stopListening() async {
    if (_speech.isListening) {
      await _speech.stop();
    }
  }
}
