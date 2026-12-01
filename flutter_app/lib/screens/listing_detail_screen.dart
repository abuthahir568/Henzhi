import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../constants/tn_data.dart';
import '../models/poultry_listing.dart';
import '../services/contact_launcher_service.dart';

class ListingDetailScreen extends StatelessWidget {
  final PoultryListing listing;

  const ListingDetailScreen({super.key, required this.listing});

  @override
  Widget build(BuildContext context) {
    final currencyFormatter = NumberFormat.currency(
      locale: 'en_IN',
      symbol: '₹',
      decimalDigits: 0,
    );
    final category = TnData.getCategory(listing.categoryId);

    return Scaffold(
      backgroundColor: const Color(0xFFFAF9F6),
      appBar: AppBar(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        title: Text(
          category.bilingualLabel,
          style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 17),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.only(bottom: 110),
        children: [
          SizedBox(
            height: 290,
            child: listing.imageUrls.isNotEmpty
                ? PageView.builder(
                    itemCount: listing.imageUrls.length,
                    itemBuilder: (context, index) => CachedNetworkImage(
                      imageUrl: listing.imageUrls[index],
                      fit: BoxFit.cover,
                      placeholder: (_, __) => Container(
                        color: const Color(0xFFF5F5F4),
                        child: const Center(child: CircularProgressIndicator()),
                      ),
                    ),
                  )
                : Container(
                    color: const Color(0xFFFEF3C7),
                    child: Center(
                      child: Image.asset(
                        'assets/images/app_icon.jpeg',
                        width: 120,
                        height: 120,
                      ),
                    ),
                  ),
          ),
          Padding(
            padding: const EdgeInsets.all(18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  currencyFormatter.format(listing.price),
                  style: const TextStyle(
                    fontSize: 30,
                    fontWeight: FontWeight.w900,
                    color: Color(0xFFB91C1C),
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  listing.title,
                  style: const TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.w800,
                    color: Color(0xFF1C1917),
                    height: 1.3,
                  ),
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    const Icon(
                      Icons.location_on_rounded,
                      size: 20,
                      color: Color(0xFFB91C1C),
                    ),
                    const SizedBox(width: 6),
                    Expanded(
                      child: Text(
                        '${listing.village}, ${listing.district}, தமிழ்நாடு',
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w600,
                          color: Color(0xFF44403C),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 20),
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: const Color(0xFFE7E5E4)),
                  ),
                  child: Column(
                    children: [
                      _specRow('இனம் (Breed)', listing.breed),
                      const Divider(height: 22),
                      _specRow('வயது (Age)', listing.age),
                      const Divider(height: 22),
                      _specRow('எடை (Weight)', listing.weight),
                      const Divider(height: 22),
                      _specRow(
                        'தடுப்பூசி (Vaccinated)',
                        listing.isVaccinated
                            ? 'ஆம் - போடப்பட்டது (Yes)'
                            : 'இல்லை (No)',
                      ),
                      const Divider(height: 22),
                      _specRow('விற்பனையாளர் (Seller)', listing.sellerName),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
                const Text(
                  'விளம்பர விவரம் (Description)',
                  style: TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w800,
                    color: Color(0xFF1C1917),
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  listing.description,
                  style: const TextStyle(
                    fontSize: 16,
                    height: 1.55,
                    color: Color(0xFF292524),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
      bottomNavigationBar: SafeArea(
        child: Container(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 14),
          decoration: const BoxDecoration(
            color: Colors.white,
            border: Border(top: BorderSide(color: Color(0xFFE7E5E4))),
          ),
          child: Row(
            children: [
              Expanded(
                child: SizedBox(
                  height: 58,
                  child: FilledButton.icon(
                    onPressed: () async {
                      final ok = await ContactLauncherService.callSeller(
                        listing.phoneNumber,
                      );
                      if (!ok && context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text('அழைப்பு திறக்க முடியவில்லை (Dialer error)'),
                          ),
                        );
                      }
                    },
                    style: FilledButton.styleFrom(
                      backgroundColor: const Color(0xFF15803D),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                    icon: const Icon(Icons.call_rounded, size: 24),
                    label: const Text(
                      'அழைக்கவும்\nCall Seller',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w800,
                        height: 1.15,
                      ),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: SizedBox(
                  height: 58,
                  child: FilledButton.icon(
                    onPressed: () async {
                      final ok = await ContactLauncherService.openWhatsApp(
                        listing: listing,
                      );
                      if (!ok && context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text('WhatsApp திறக்க முடியவில்லை'),
                          ),
                        );
                      }
                    },
                    style: FilledButton.styleFrom(
                      backgroundColor: const Color(0xFF0F766E),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                    icon: const Icon(Icons.chat_rounded, size: 24),
                    label: const Text(
                      'வாட்ஸ்அப்\nWhatsApp',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w800,
                        height: 1.15,
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _specRow(String label, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: const TextStyle(
            fontSize: 15,
            fontWeight: FontWeight.w600,
            color: Color(0xFF78716C),
          ),
        ),
        const SizedBox(width: 12),
        Flexible(
          child: Text(
            value,
            textAlign: TextAlign.end,
            style: const TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w700,
              color: Color(0xFF1C1917),
            ),
          ),
        ),
      ],
    );
  }
}
