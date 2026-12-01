import 'package:cloud_firestore/cloud_firestore.dart';

class PoultryListing {
  final String id;
  final String title;
  final String description;
  final String categoryId;
  final String breed;
  final String age;
  final String weight;
  final int price;
  final bool isVaccinated;
  final String district;
  final String village;
  final String sellerName;
  final String phoneNumber;
  final String whatsappNumber;
  final List<String> imageUrls;
  final DateTime createdAt;

  const PoultryListing({
    required this.id,
    required this.title,
    required this.description,
    required this.categoryId,
    required this.breed,
    required this.age,
    required this.weight,
    required this.price,
    required this.isVaccinated,
    required this.district,
    required this.village,
    required this.sellerName,
    required this.phoneNumber,
    required this.whatsappNumber,
    required this.imageUrls,
    required this.createdAt,
  });

  factory PoultryListing.fromFirestore(DocumentSnapshot<Map<String, dynamic>> doc) {
    final data = doc.data() ?? <String, dynamic>{};
    final timestamp = data['createdAt'];
    DateTime parsedDate = DateTime.now();
    if (timestamp is Timestamp) {
      parsedDate = timestamp.toDate();
    }

    return PoultryListing(
      id: doc.id,
      title: (data['title'] ?? '') as String,
      description: (data['description'] ?? '') as String,
      categoryId: (data['categoryId'] ?? 'nattu_kozhi') as String,
      breed: (data['breed'] ?? '') as String,
      age: (data['age'] ?? '') as String,
      weight: (data['weight'] ?? '') as String,
      price: (data['price'] is num) ? (data['price'] as num).toInt() : 0,
      isVaccinated: (data['isVaccinated'] ?? false) as bool,
      district: (data['district'] ?? '') as String,
      village: (data['village'] ?? '') as String,
      sellerName: (data['sellerName'] ?? '') as String,
      phoneNumber: (data['phoneNumber'] ?? '') as String,
      whatsappNumber: (data['whatsappNumber'] ?? data['phoneNumber'] ?? '') as String,
      imageUrls: List<String>.from(data['imageUrls'] ?? const <String>[]),
      createdAt: parsedDate,
    );
  }

  Map<String, dynamic> toFirestore() {
    return {
      'title': title.trim(),
      'description': description.trim(),
      'categoryId': categoryId,
      'breed': breed.trim(),
      'age': age.trim(),
      'weight': weight.trim(),
      'price': price,
      'isVaccinated': isVaccinated,
      'district': district.trim(),
      'village': village.trim(),
      'sellerName': sellerName.trim(),
      'phoneNumber': phoneNumber.trim(),
      'whatsappNumber': whatsappNumber.trim(),
      'imageUrls': imageUrls,
      'createdAt': FieldValue.serverTimestamp(),
    };
  }
}
