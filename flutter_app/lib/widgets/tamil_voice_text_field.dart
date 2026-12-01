import 'package:flutter/material.dart';
import '../services/tamil_voice_service.dart';

class TamilVoiceTextField extends StatefulWidget {
  final TextEditingController controller;
  final String labelText;
  final String hintText;
  final int maxLines;
  final String? Function(String?)? validator;
  final TamilVoiceService voiceService;

  const TamilVoiceTextField({
    super.key,
    required this.controller,
    required this.labelText,
    required this.hintText,
    required this.voiceService,
    this.maxLines = 1,
    this.validator,
  });

  @override
  State<TamilVoiceTextField> createState() => _TamilVoiceTextFieldState();
}

class _TamilVoiceTextFieldState extends State<TamilVoiceTextField> {
  bool _isListening = false;
  String _prefixBeforeSpeech = '';

  Future<void> _toggleListening() async {
    if (_isListening) {
      await widget.voiceService.stopListening();
      if (mounted) {
        setState(() => _isListening = false);
      }
      return;
    }

    _prefixBeforeSpeech = widget.controller.text.trim();
    setState(() => _isListening = true);

    await widget.voiceService.startListening(
      onResult: (recognizedText, isFinal) {
        if (!mounted) return;
        final combined = _prefixBeforeSpeech.isEmpty
            ? recognizedText
            : '$_prefixBeforeSpeech $recognizedText';
        widget.controller.value = TextEditingValue(
          text: combined,
          selection: TextSelection.collapsed(offset: combined.length),
        );
        if (isFinal) {
          setState(() => _isListening = false);
        }
      },
      onStatus: (status) {
        if (!mounted) return;
        if (status == 'notListening' || status == 'done') {
          setState(() => _isListening = false);
        }
      },
      onError: (errorMsg) {
        if (!mounted) return;
        setState(() => _isListening = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              'தமிழ் குரல் பதிவு பிழை: $errorMsg',
              style: const TextStyle(fontSize: 15),
            ),
            backgroundColor: const Color(0xFFB91C1C),
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          widget.labelText,
          style: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w700,
            color: Color(0xFF1C1917),
          ),
        ),
        const SizedBox(height: 8),
        Row(
          crossAxisAlignment: widget.maxLines > 1
              ? CrossAxisAlignment.start
              : CrossAxisAlignment.center,
          children: [
            Expanded(
              child: TextFormField(
                controller: widget.controller,
                maxLines: widget.maxLines,
                validator: widget.validator,
                style: const TextStyle(fontSize: 16, height: 1.45),
                decoration: InputDecoration(
                  hintText: widget.hintText,
                  hintStyle: const TextStyle(color: Color(0xFF78716C)),
                  filled: true,
                  fillColor: Colors.white,
                  contentPadding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 14,
                  ),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(14),
                    borderSide: const BorderSide(color: Color(0xFFD6D3D1)),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(14),
                    borderSide: const BorderSide(color: Color(0xFFD6D3D1)),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(14),
                    borderSide: const BorderSide(
                      color: Color(0xFFB91C1C),
                      width: 2,
                    ),
                  ),
                ),
              ),
            ),
            const SizedBox(width: 10),
            Tooltip(
              message: 'தமிழில் பேச மைக் அழுத்தவும் (Tap to speak in Tamil)',
              child: Material(
                color: _isListening
                    ? const Color(0xFFB91C1C)
                    : const Color(0xFFFEF3C7),
                borderRadius: BorderRadius.circular(14),
                child: InkWell(
                  onTap: _toggleListening,
                  borderRadius: BorderRadius.circular(14),
                  child: Container(
                    width: 56,
                    height: 56,
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(
                        color: _isListening
                            ? const Color(0xFFB91C1C)
                            : const Color(0xFFD97706),
                        width: 1.5,
                      ),
                    ),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          _isListening ? Icons.stop_rounded : Icons.mic_rounded,
                          size: 26,
                          color: _isListening
                              ? Colors.white
                              : const Color(0xFF92400E),
                        ),
                        Text(
                          _isListening ? 'நிறுத்து' : 'தமிழ்',
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w700,
                            color: _isListening
                                ? Colors.white
                                : const Color(0xFF92400E),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
        if (_isListening)
          const Padding(
            padding: EdgeInsets.only(top: 6),
            child: Text(
              'கேட்கிறது... தமிழில் தெளிவாகப் பேசுங்கள் (Listening in Tamil ta-IN...)',
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: Color(0xFFB91C1C),
              ),
            ),
          ),
      ],
    );
  }
}
