import 'dart:io';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_storage/firebase_storage.dart';
import '../constants/tn_data.dart';
import '../models/poultry_listing.dart';

class FirebaseService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;
  final FirebaseStorage _storage = FirebaseStorage.instance;

  CollectionReference<Map<String, dynamic>> get _listingsRef =>
      _firestore.collection('poultry_listings');

  /// Real-time filtered stream of poultry listings from Cloud Firestore.
  Stream<List<PoultryListing>> watchListings({
    String? categoryId,
    String? district,
  }) {
    Query<Map<String, dynamic>> query =
        _listingsRef.orderBy('createdAt', descending: true);

    if (categoryId != null && categoryId.isNotEmpty && categoryId != 'ALL') {
      query = query.where('categoryId', isEqualTo: categoryId);
    }

    if (district != null &&
        district.isNotEmpty &&
        district != TnData.allDistrictsKey) {
      query = query.where('district', isEqualTo: district);
    }

    return query.limit(60).snapshots().map(
          (snapshot) =>
              snapshot.docs.map(PoultryListing.fromFirestore).toList(),
        );
  }

  /// Uploads selected images to Firebase Storage and returns download URLs.
  Future<List<String>> uploadListingImages({
    required String listingId,
    required List<File> imageFiles,
  }) async {
    final List<String> downloadUrls = [];
    for (int i = 0; i < imageFiles.length; i++) {
      final File file = imageFiles[i];
      final String fileName =
          'img_${DateTime.now().millisecondsSinceEpoch}_$i.jpg';
      final Reference ref =
          _storage.ref().child('poultry_listings/$listingId/$fileName');

      final UploadTask task = ref.putFile(
        file,
        SettableMetadata(contentType: 'image/jpeg'),
      );
      final TaskSnapshot snapshot = await task;
      final String url = await snapshot.ref.getDownloadURL();
      downloadUrls.add(url);
    }
    return downloadUrls;
  }

  /// Creates a new Firestore listing document after uploading photos to Storage.
  Future<String> createListing({
    required PoultryListing listing,
    required List<File> imageFiles,
  }) async {
    final DocumentReference<Map<String, dynamic>> docRef = _listingsRef.doc();
    final List<String> uploadedUrls = imageFiles.isNotEmpty
        ? await uploadListingImages(
            listingId: docRef.id,
            imageFiles: imageFiles,
          )
        : <String>[];

    final PoultryListing listingWithPhotos = PoultryListing(
      id: docRef.id,
      title: listing.title,
      description: listing.description,
      categoryId: listing.categoryId,
      breed: listing.breed,
      age: listing.age,
      weight: listing.weight,
      price: listing.price,
      isVaccinated: listing.isVaccinated,
      district: listing.district,
      village: listing.village,
      sellerName: listing.sellerName,
      phoneNumber: listing.phoneNumber,
      whatsappNumber: listing.whatsappNumber,
      imageUrls: uploadedUrls,
      createdAt: DateTime.now(),
    );

    await docRef.set(listingWithPhotos.toFirestore());
    return docRef.id;
  }
}
