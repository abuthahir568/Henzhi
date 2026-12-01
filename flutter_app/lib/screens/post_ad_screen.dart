import 'dart:io';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../constants/tn_data.dart';
import '../models/poultry_listing.dart';
import '../services/firebase_service.dart';
import '../services/tamil_voice_service.dart';
import '../widgets/tamil_voice_text_field.dart';

class PostAdScreen extends StatefulWidget {
  const PostAdScreen({super.key});

  @override
  State<PostAdScreen> createState() => _PostAdScreenState();
}

class _PostAdScreenState extends State<PostAdScreen> {
  final _formKey = GlobalKey<FormState>();
  final _firebaseService = FirebaseService();
  final _voiceService = TamilVoiceService();
  final _imagePicker = ImagePicker();

  final _titleController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _ageController = TextEditingController();
  final _weightController = TextEditingController();
  final _priceController = TextEditingController();
  final _villageController = TextEditingController();
  final _sellerNameController = TextEditingController();
  final _phoneController = TextEditingController();

  String _selectedCategoryId = TnData.categories.first.id;
  String _selectedBreed = TnData.breeds.first;
  String _selectedDistrict = TnData.districts.first.english;
  bool _isVaccinated = true;
  bool _isSubmitting = false;
  final List<File> _selectedImages = [];

  @override
  void dispose() {
    _voiceService.stopListening();
    _titleController.dispose();
    _descriptionController.dispose();
    _ageController.dispose();
    _weightController.dispose();
    _priceController.dispose();
    _villageController.dispose();
    _sellerNameController.dispose();
    _phoneController.dispose();
    super.dispose();
  }

  Future<void> _pickImage(ImageSource source) async {
    final XFile? picked = await _imagePicker.pickImage(
      source: source,
      imageQuality: 78,
      maxWidth: 1400,
    );
    if (picked != null && mounted) {
      setState(() {
        if (_selectedImages.length < 4) {
          _selectedImages.add(File(picked.path));
        }
      });
    }
  }

  Future<void> _submitAd() async {
    if (!_formKey.currentState!.validate()) return;
    if (_selectedImages.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'குறைந்தது ஒரு புகைப்படமாவது சேர்க்கவும் (Please add at least 1 photo)',
          ),
          backgroundColor: Color(0xFFB91C1C),
        ),
      );
      return;
    }

    setState(() => _isSubmitting = true);
    try {
      final listing = PoultryListing(
        id: '',
        title: _titleController.text,
        description: _descriptionController.text,
        categoryId: _selectedCategoryId,
        breed: _selectedBreed,
        age: _ageController.text,
        weight: _weightController.text,
        price: int.tryParse(_priceController.text.trim()) ?? 0,
        isVaccinated: _isVaccinated,
        district: _selectedDistrict,
        village: _villageController.text,
        sellerName: _sellerNameController.text,
        phoneNumber: _phoneController.text,
        whatsappNumber: _phoneController.text,
        imageUrls: const [],
        createdAt: DateTime.now(),
      );

      await _firebaseService.createListing(
        listing: listing,
        imageFiles: _selectedImages,
      );

      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'விளம்பரம் வெற்றிகரமாக வெளியிடப்பட்டது! (Ad published successfully!)',
          ),
          backgroundColor: Color(0xFF15803D),
        ),
      );
      Navigator.of(context).pop();
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('பிழை ஏற்பட்டது: $e'),
          backgroundColor: const Color(0xFFB91C1C),
        ),
      );
    } finally {
      if (mounted) {
        setState(() => _isSubmitting = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFFAF9F6),
      appBar: AppBar(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        title: const Text(
          'புதிய விளம்பரம் போடு (Post Ad)',
          style: TextStyle(fontWeight: FontWeight.w800, fontSize: 19),
        ),
      ),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            // Photo Upload Section
            const Text(
              'புகைப்படங்கள் சேர்க்கவும் (Upload Photos - Max 4)',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: SizedBox(
                    height: 54,
                    child: OutlinedButton.icon(
                      onPressed: () => _pickImage(ImageSource.camera),
                      icon: const Icon(Icons.camera_alt_rounded),
                      label: const Text(
                        'கேமரா (Camera)',
                        style: TextStyle(fontWeight: FontWeight.w700),
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: SizedBox(
                    height: 54,
                    child: OutlinedButton.icon(
                      onPressed: () => _pickImage(ImageSource.gallery),
                      icon: const Icon(Icons.photo_library_rounded),
                      label: const Text(
                        'கேலரி (Gallery)',
                        style: TextStyle(fontWeight: FontWeight.w700),
                      ),
                    ),
                  ),
                ),
              ],
            ),
            if (_selectedImages.isNotEmpty) ...[
              const SizedBox(height: 12),
              SizedBox(
                height: 96,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  itemCount: _selectedImages.length,
                  separatorBuilder: (_, __) => const SizedBox(width: 10),
                  itemBuilder: (context, index) {
                    return Stack(
                      children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(12),
                          child: Image.file(
                            _selectedImages[index],
                            width: 96,
                            height: 96,
                            fit: BoxFit.cover,
                          ),
                        ),
                        Positioned(
                          top: 4,
                          right: 4,
                          child: InkWell(
                            onTap: () => setState(
                              () => _selectedImages.removeAt(index),
                            ),
                            child: Container(
                              padding: const EdgeInsets.all(4),
                              decoration: const BoxDecoration(
                                color: Colors.black87,
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(
                                Icons.close,
                                size: 16,
                                color: Colors.white,
                              ),
                            ),
                          ),
                        ),
                      ],
                    );
                  },
                ),
              ),
            ],
            const SizedBox(height: 20),

            // Category Dropdown
            DropdownButtonFormField<String>(
              value: _selectedCategoryId,
              decoration: _inputDecoration('பிரிவு (Category)'),
              items: TnData.categories
                  .map(
                    (c) => DropdownMenuItem(
                      value: c.id,
                      child: Text(c.bilingualLabel),
                    ),
                  )
                  .toList(),
              onChanged: (v) {
                if (v != null) setState(() => _selectedCategoryId = v);
              },
            ),
            const SizedBox(height: 18),

            // Title with Tamil Voice-to-Text (ta-IN)
            TamilVoiceTextField(
              controller: _titleController,
              voiceService: _voiceService,
              labelText: 'தலைப்பு (Title) - தமிழில் பேச மைக் அழுத்தவும்',
              hintText: 'எ.கா: 10 மாத சிறுவிடை நாட்டுக்கோழி விற்பனைக்கு',
              validator: (v) => (v == null || v.trim().isEmpty)
                  ? 'தலைப்பை உள்ளிடவும் (Title required)'
                  : null,
            ),
            const SizedBox(height: 18),

            // Breed / Inam
            DropdownButtonFormField<String>(
              value: _selectedBreed,
              decoration: _inputDecoration('கோழி இனம் (Breed / Inam)'),
              items: TnData.breeds
                  .map((b) => DropdownMenuItem(value: b, child: Text(b)))
                  .toList(),
              onChanged: (v) {
                if (v != null) setState(() => _selectedBreed = v);
              },
            ),
            const SizedBox(height: 18),

            // Age & Weight
            Row(
              children: [
                Expanded(
                  child: TextFormField(
                    controller: _ageController,
                    decoration: _inputDecoration(
                      'வயது (Age)',
                      hint: 'எ.கா: 8 மாதங்கள்',
                    ),
                    validator: (v) =>
                        (v == null || v.trim().isEmpty) ? 'தேவை' : null,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: TextFormField(
                    controller: _weightController,
                    decoration: _inputDecoration(
                      'எடை (Weight)',
                      hint: 'எ.கா: 1.8 கிலோ',
                    ),
                    validator: (v) =>
                        (v == null || v.trim().isEmpty) ? 'தேவை' : null,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 18),

            // Price in ₹
            TextFormField(
              controller: _priceController,
              keyboardType: TextInputType.number,
              decoration: _inputDecoration(
                'விலை ₹ (Price in INR)',
                hint: 'எ.கா: 850',
              ),
              validator: (v) {
                final parsed = int.tryParse((v ?? '').trim());
                if (parsed == null || parsed <= 0) {
                  return 'சரியான விலையை உள்ளிடவும்';
                }
                return null;
              },
            ),
            const SizedBox(height: 18),

            // Vaccination Status (Yes / No Toggle)
            const Text(
              'தடுப்பூசி போடப்பட்டதா? (Vaccination Status)',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(
                  child: _vaccinationButton(
                    label: 'ஆம் (Yes)',
                    selected: _isVaccinated,
                    activeColor: const Color(0xFF15803D),
                    onTap: () => setState(() => _isVaccinated = true),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _vaccinationButton(
                    label: 'இல்லை (No)',
                    selected: !_isVaccinated,
                    activeColor: const Color(0xFF57534E),
                    onTap: () => setState(() => _isVaccinated = false),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 18),

            // District & Village Location
            DropdownButtonFormField<String>(
              value: _selectedDistrict,
              decoration: _inputDecoration('மாவட்டம் (District)'),
              items: TnData.districts
                  .map(
                    (d) => DropdownMenuItem(
                      value: d.english,
                      child: Text(d.label),
                    ),
                  )
                  .toList(),
              onChanged: (v) {
                if (v != null) setState(() => _selectedDistrict = v);
              },
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _villageController,
              decoration: _inputDecoration(
                'கிராமம் / பகுதி (Village / Area)',
                hint: 'எ.கா: பொள்ளாச்சி / Pollachi',
              ),
              validator: (v) =>
                  (v == null || v.trim().isEmpty) ? 'ஊர் பெயரை உள்ளிடவும்' : null,
            ),
            const SizedBox(height: 18),

            // Description with Tamil Voice-to-Text (ta-IN)
            TamilVoiceTextField(
              controller: _descriptionController,
              voiceService: _voiceService,
              maxLines: 4,
              labelText: 'விவரம் (Description) - தமிழில் பேச மைக் அழுத்தவும்',
              hintText:
                  'கோழியின் ஆரோக்கியம், தீவனம், மற்றும் விவரங்களை தமிழில் சொல்லவும்...',
              validator: (v) => (v == null || v.trim().isEmpty)
                  ? 'விவரத்தை உள்ளிடவும்'
                  : null,
            ),
            const SizedBox(height: 18),

            // Seller Name & Phone
            TextFormField(
              controller: _sellerNameController,
              decoration: _inputDecoration(
                'விற்பனையாளர் பெயர் (Seller Name)',
                hint: 'எ.கா: முருகன்',
              ),
              validator: (v) =>
                  (v == null || v.trim().isEmpty) ? 'பெயரை உள்ளிடவும்' : null,
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _phoneController,
              keyboardType: TextInputType.phone,
              maxLength: 10,
              decoration: _inputDecoration(
                'மொபைல் / வாட்ஸ்அப் எண் (Phone & WhatsApp)',
                hint: '9876543210',
              ),
              validator: (v) {
                final digits = (v ?? '').replaceAll(RegExp(r'\D'), '');
                if (digits.length != 10) {
                  return '10 இலக்க மொபைல் எண்ணை உள்ளிடவும்';
                }
                return null;
              },
            ),
            const SizedBox(height: 22),

            // Submit Button
            SizedBox(
              height: 58,
              child: FilledButton(
                onPressed: _isSubmitting ? null : _submitAd,
                style: FilledButton.styleFrom(
                  backgroundColor: const Color(0xFFB91C1C),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                  ),
                ),
                child: _isSubmitting
                    ? const SizedBox(
                        width: 24,
                        height: 24,
                        child: CircularProgressIndicator(
                          color: Colors.white,
                          strokeWidth: 2.5,
                        ),
                      )
                    : const Text(
                        'விளம்பரத்தை வெளியிடு (Publish Ad)',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
              ),
            ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  InputDecoration _inputDecoration(String label, {String? hint}) {
    return InputDecoration(
      labelText: label,
      hintText: hint,
      filled: true,
      fillColor: Colors.white,
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 15),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: Color(0xFFD6D3D1)),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: Color(0xFFD6D3D1)),
      ),
    );
  }

  Widget _vaccinationButton({
    required String label,
    required bool selected,
    required Color activeColor,
    required VoidCallback onTap,
  }) {
    return SizedBox(
      height: 52,
      child: OutlinedButton(
        onPressed: onTap,
        style: OutlinedButton.styleFrom(
          backgroundColor: selected ? activeColor : Colors.white,
          foregroundColor: selected ? Colors.white : const Color(0xFF1C1917),
          side: BorderSide(
            color: selected ? activeColor : const Color(0xFFD6D3D1),
            width: 1.5,
          ),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
        ),
        child: Text(
          label,
          style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
        ),
      ),
    );
  }
}
