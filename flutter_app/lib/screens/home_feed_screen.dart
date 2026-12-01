import 'package:flutter/material.dart';
import '../constants/tn_data.dart';
import '../models/poultry_listing.dart';
import '../services/firebase_service.dart';
import '../widgets/listing_card.dart';
import 'listing_detail_screen.dart';
import 'post_ad_screen.dart';

class HomeFeedScreen extends StatefulWidget {
  const HomeFeedScreen({super.key});

  @override
  State<HomeFeedScreen> createState() => _HomeFeedScreenState();
}

class _HomeFeedScreenState extends State<HomeFeedScreen> {
  final FirebaseService _firebaseService = FirebaseService();
  String _selectedCategoryId = 'ALL';
  String _selectedDistrict = TnData.allDistrictsKey;
  bool _tamilPrimary = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFFAF9F6),
      appBar: AppBar(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        elevation: 0,
        toolbarHeight: 68,
        title: Row(
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(10),
              child: Image.asset(
                'assets/images/app_icon.jpeg',
                width: 42,
                height: 42,
                fit: BoxFit.cover,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    _tamilPrimary ? 'நாட்டுக்கோழி சந்தை' : 'Nattu Kozhi Sandhai',
                    style: const TextStyle(
                      fontSize: 19,
                      fontWeight: FontWeight.w800,
                      color: Color(0xFF1C1917),
                    ),
                  ),
                  Text(
                    _tamilPrimary
                        ? 'Tamil Nadu Poultry Market'
                        : 'தமிழ்நாடு கோழி விற்பனை சந்தை',
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: Color(0xFF78716C),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 12),
            child: OutlinedButton(
              onPressed: () => setState(() => _tamilPrimary = !_tamilPrimary),
              style: OutlinedButton.styleFrom(
                minimumSize: const Size(48, 42),
                side: const BorderSide(color: Color(0xFFD6D3D1)),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
              child: Text(
                _tamilPrimary ? 'EN' : 'தமிழ்',
                style: const TextStyle(
                  fontWeight: FontWeight.w700,
                  color: Color(0xFF1C1917),
                ),
              ),
            ),
          ),
        ],
      ),
      body: Column(
        children: [
          // District Filter Dropdown + Category Filter Chips
          Container(
            color: Colors.white,
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                DropdownButtonFormField<String>(
                  value: _selectedDistrict,
                  isExpanded: true,
                  decoration: InputDecoration(
                    prefixIcon: const Icon(
                      Icons.location_city_rounded,
                      color: Color(0xFFB91C1C),
                    ),
                    labelText: _tamilPrimary
                        ? 'மாவட்டம் தேர்வு செய்க (District Filter)'
                        : 'Select Tamil Nadu District',
                    filled: true,
                    fillColor: const Color(0xFFFAF9F6),
                    contentPadding: const EdgeInsets.symmetric(
                      horizontal: 14,
                      vertical: 12,
                    ),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(14),
                      borderSide: const BorderSide(color: Color(0xFFD6D3D1)),
                    ),
                  ),
                  items: [
                    DropdownMenuItem(
                      value: TnData.allDistrictsKey,
                      child: Text(
                        _tamilPrimary
                            ? 'அனைத்து மாவட்டங்கள் (All TN Districts)'
                            : 'All Tamil Nadu Districts',
                        style: const TextStyle(fontWeight: FontWeight.w600),
                      ),
                    ),
                    ...TnData.districts.map(
                      (d) => DropdownMenuItem(
                        value: d.english,
                        child: Text(d.label),
                      ),
                    ),
                  ],
                  onChanged: (value) {
                    if (value != null) {
                      setState(() => _selectedDistrict = value);
                    }
                  },
                ),
                const SizedBox(height: 12),
                SizedBox(
                  height: 46,
                  child: ListView(
                    scrollDirection: Axis.horizontal,
                    children: [
                      _categoryChip(
                        id: 'ALL',
                        label: _tamilPrimary ? 'அனைத்தும் (All)' : 'All',
                        icon: Icons.apps_rounded,
                      ),
                      ...TnData.categories.map(
                        (cat) => _categoryChip(
                          id: cat.id,
                          label: _tamilPrimary
                              ? '${cat.tamilName} (${cat.englishName})'
                              : cat.englishName,
                          icon: cat.icon,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const Divider(height: 1, color: Color(0xFFE7E5E4)),
          // Live Firestore Feed
          Expanded(
            child: StreamBuilder<List<PoultryListing>>(
              stream: _firebaseService.watchListings(
                categoryId: _selectedCategoryId,
                district: _selectedDistrict,
              ),
              builder: (context, snapshot) {
                if (snapshot.connectionState == ConnectionState.waiting) {
                  return const Center(
                    child: CircularProgressIndicator(color: Color(0xFFB91C1C)),
                  );
                }

                if (snapshot.hasError) {
                  return Center(
                    child: Padding(
                      padding: const EdgeInsets.all(24),
                      child: Text(
                        'தகவல்களை ஏற்ற முடியவில்லை: ${snapshot.error}',
                        textAlign: TextAlign.center,
                        style: const TextStyle(fontSize: 16),
                      ),
                    ),
                  );
                }

                final listings = snapshot.data ?? <PoultryListing>[];
                if (listings.isEmpty) {
                  return Center(
                    child: Padding(
                      padding: const EdgeInsets.all(28),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(
                            Icons.search_off_rounded,
                            size: 56,
                            color: Color(0xFFA8A29E),
                          ),
                          const SizedBox(height: 12),
                          Text(
                            _tamilPrimary
                                ? 'இந்த பிரிவில் விளம்பரங்கள் இல்லை.\nமுதல் விளம்பரத்தை நீங்களே போடுங்கள்!'
                                : 'No listings found for this filter.\nBe the first to post an ad!',
                            textAlign: TextAlign.center,
                            style: const TextStyle(
                              fontSize: 17,
                              fontWeight: FontWeight.w600,
                              color: Color(0xFF57534E),
                              height: 1.4,
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                }

                return ListView.builder(
                  padding: const EdgeInsets.fromLTRB(16, 16, 16, 96),
                  itemCount: listings.length,
                  itemBuilder: (context, index) {
                    final item = listings[index];
                    return ListingCard(
                      listing: item,
                      onTap: () {
                        Navigator.of(context).push(
                          MaterialPageRoute(
                            builder: (_) => ListingDetailScreen(listing: item),
                          ),
                        );
                      },
                    );
                  },
                );
              },
            ),
          ),
        ],
      ),
      floatingActionButton: SizedBox(
        height: 58,
        child: FloatingActionButton.extended(
          onPressed: () {
            Navigator.of(context).push(
              MaterialPageRoute(builder: (_) => const PostAdScreen()),
            );
          },
          backgroundColor: const Color(0xFFB91C1C),
          foregroundColor: Colors.white,
          icon: const Icon(Icons.add_a_photo_rounded, size: 24),
          label: Text(
            _tamilPrimary ? 'விளம்பரம் போடு' : 'Post Ad',
            style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
          ),
        ),
      ),
    );
  }

  Widget _categoryChip({
    required String id,
    required String label,
    required IconData icon,
  }) {
    final bool selected = _selectedCategoryId == id;
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: ChoiceChip(
        selected: selected,
        onSelected: (_) => setState(() => _selectedCategoryId = id),
        avatar: Icon(
          icon,
          size: 18,
          color: selected ? Colors.white : const Color(0xFF57534E),
        ),
        label: Text(
          label,
          style: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w700,
            color: selected ? Colors.white : const Color(0xFF1C1917),
          ),
        ),
        selectedColor: const Color(0xFFB91C1C),
        backgroundColor: const Color(0xFFF5F5F4),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
          side: BorderSide(
            color: selected
                ? const Color(0xFFB91C1C)
                : const Color(0xFFD6D3D1),
          ),
        ),
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
      ),
    );
  }
}
