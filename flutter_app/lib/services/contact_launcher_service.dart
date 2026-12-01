import 'package:url_launcher/url_launcher.dart';
import '../models/poultry_listing.dart';

class ContactLauncherService {
  /// Normalizes an Indian mobile number to 10 digits.
  static String _cleanIndianDigits(String raw) {
    final digits = raw.replaceAll(RegExp(r'\D'), '');
    if (digits.length > 10 && digits.startsWith('91')) {
      return digits.substring(digits.length - 10);
    }
    return digits;
  }

  /// Opens the phone dialer with tel: URI.
  static Future<bool> callSeller(String phoneNumber) async {
    final cleanDigits = _cleanIndianDigits(phoneNumber);
    if (cleanDigits.isEmpty) return false;

    final Uri telUri = Uri(scheme: 'tel', path: '+91$cleanDigits');
    if (await canLaunchUrl(telUri)) {
      return launchUrl(telUri, mode: LaunchMode.externalApplication);
    }
    return false;
  }

  /// Opens WhatsApp directly with a pre-filled Tamil message about the listing.
  static Future<bool> openWhatsApp({
    required PoultryListing listing,
  }) async {
    final targetPhone = listing.whatsappNumber.isNotEmpty
        ? listing.whatsappNumber
        : listing.phoneNumber;
    final cleanDigits = _cleanIndianDigits(targetPhone);
    if (cleanDigits.isEmpty) return false;

    final String tamilMessage =
        'வணக்கம் ${listing.sellerName}! நாட்டுக்கோழி சந்தை செயலியில் உங்கள் '
        '"${listing.title}" (${listing.breed}, ₹${listing.price}) விளம்பரத்தை பார்த்தேன். '
        'இது விற்பனைக்கு உள்ளதா?';

    final Uri whatsappUri = Uri.parse(
      'https://wa.me/91$cleanDigits?text=${Uri.encodeComponent(tamilMessage)}',
    );

    if (await canLaunchUrl(whatsappUri)) {
      return launchUrl(whatsappUri, mode: LaunchMode.externalApplication);
    }
    return false;
  }
}
