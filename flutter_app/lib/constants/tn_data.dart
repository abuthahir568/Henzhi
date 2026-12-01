import 'package:flutter/material.dart';

class PoultryCategory {
  final String id;
  final String tamilName;
  final String englishName;
  final IconData icon;

  const PoultryCategory({
    required this.id,
    required this.tamilName,
    required this.englishName,
    required this.icon,
  });

  String get bilingualLabel => '$tamilName ($englishName)';
}

class TnDistrict {
  final String english;
  final String tamil;

  const TnDistrict({required this.english, required this.tamil});

  String get label => '$tamil / $english';
}

class TnData {
  static const String allDistrictsKey = 'ALL';

  static const List<PoultryCategory> categories = [
    PoultryCategory(
      id: 'nattu_kozhi',
      tamilName: 'நாட்டுக்கோழி',
      englishName: 'Nattu Kozhi',
      icon: Icons.egg_alt_outlined,
    ),
    PoultryCategory(
      id: 'seval',
      tamilName: 'சேவல்',
      englishName: 'Seval',
      icon: Icons.pets_outlined,
    ),
    PoultryCategory(
      id: 'kozhi_kunju',
      tamilName: 'கோழிக்குஞ்சு',
      englishName: 'Kozhi Kunju / Chicks',
      icon: Icons.cruelty_free_outlined,
    ),
    PoultryCategory(
      id: 'muttai',
      tamilName: 'முட்டை',
      englishName: 'Muttai / Eggs',
      icon: Icons.egg_outlined,
    ),
    PoultryCategory(
      id: 'feed_cages',
      tamilName: 'தீவனம் & கூண்டு',
      englishName: 'Feed & Cages',
      icon: Icons.grid_view_outlined,
    ),
  ];

  static const List<String> breeds = [
    'சிறுவிடை (Siruvidai)',
    'பெருவிடை (Peruvidai)',
    'கடக்நாத் / கருங்கோழி (Kadaknath)',
    'அசில் / கட்டு சேவல் (Aseel)',
    'கிரிராஜா (Giriraja)',
    'காவேரி (Kaveri)',
    'கிராமப்ரியா (Gramapriya)',
    'பிற இனம் / பொருட்கள் (Other)',
  ];

  static const List<TnDistrict> districts = [
    TnDistrict(english: 'Coimbatore', tamil: 'கோயம்புத்தூர்'),
    TnDistrict(english: 'Madurai', tamil: 'மதுரை'),
    TnDistrict(english: 'Erode', tamil: 'ஈரோடு'),
    TnDistrict(english: 'Salem', tamil: 'சேலம்'),
    TnDistrict(english: 'Namakkal', tamil: 'நாமக்கல்'),
    TnDistrict(english: 'Tiruppur', tamil: 'திருப்பூர்'),
    TnDistrict(english: 'Tiruchirappalli', tamil: 'திருச்சிராப்பள்ளி'),
    TnDistrict(english: 'Thanjavur', tamil: 'தஞ்சாவூர்'),
    TnDistrict(english: 'Dindigul', tamil: 'திண்டுக்கல்'),
    TnDistrict(english: 'Tirunelveli', tamil: 'திருநெல்வேலி'),
    TnDistrict(english: 'Chennai', tamil: 'சென்னை'),
    TnDistrict(english: 'Vellore', tamil: 'வேலூர்'),
    TnDistrict(english: 'Virudhunagar', tamil: 'விருதுநகர்'),
    TnDistrict(english: 'Karur', tamil: 'கரூர்'),
    TnDistrict(english: 'Pudukkottai', tamil: 'புதுக்கோட்டை'),
    TnDistrict(english: 'Sivaganga', tamil: 'சிவகங்கை'),
    TnDistrict(english: 'Ramanathapuram', tamil: 'இராமநாதபுரம்'),
    TnDistrict(english: 'Thoothukudi', tamil: 'தூத்துக்குடி'),
    TnDistrict(english: 'Kanyakumari', tamil: 'கன்னியாகுமரி'),
    TnDistrict(english: 'Cuddalore', tamil: 'கடலூர்'),
    TnDistrict(english: 'Villupuram', tamil: 'விழுப்புரம்'),
    TnDistrict(english: 'Kallakurichi', tamil: 'கள்ளக்குறிச்சி'),
    TnDistrict(english: 'Krishnagiri', tamil: 'கிருஷ்ணகிரி'),
    TnDistrict(english: 'Dharmapuri', tamil: 'தர்மபுரி'),
    TnDistrict(english: 'Tiruvannamalai', tamil: 'திருவண்ணாமலை'),
    TnDistrict(english: 'Kancheepuram', tamil: 'காஞ்சிபுரம்'),
    TnDistrict(english: 'Chengalpattu', tamil: 'செங்கல்பட்டு'),
    TnDistrict(english: 'Tiruvallur', tamil: 'திருவள்ளூர்'),
    TnDistrict(english: 'Ranipet', tamil: 'ராணிப்பேட்டை'),
    TnDistrict(english: 'Tirupattur', tamil: 'திருப்பத்தூர்'),
    TnDistrict(english: 'Nagapattinam', tamil: 'நாகப்பட்டினம்'),
    TnDistrict(english: 'Mayiladuthurai', tamil: 'மயிலாடுதுறை'),
    TnDistrict(english: 'Thiruvarur', tamil: 'திருவாரூர்'),
    TnDistrict(english: 'Ariyalur', tamil: 'அரியலூர்'),
    TnDistrict(english: 'Perambalur', tamil: 'பெரம்பலூர்'),
    TnDistrict(english: 'Tenkasi', tamil: 'தென்காசி'),
    TnDistrict(english: 'Theni', tamil: 'தேனி'),
    TnDistrict(english: 'The Nilgiris', tamil: 'நீலகிரி'),
  ];

  static PoultryCategory getCategory(String id) {
    return categories.firstWhere(
      (c) => c.id == id,
      orElse: () => categories.first,
    );
  }
}
