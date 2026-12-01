export type CategoryId =
  | 'nattu_kozhi'
  | 'seval'
  | 'kozhi_kunju'
  | 'muttai'
  | 'feed_cages';

export type LanguageMode = 'both' | 'ta' | 'en';

export interface PoultryCategory {
  id: CategoryId;
  tamilName: string;
  englishName: string;
}

export interface TnDistrict {
  english: string;
  tamil: string;
}

export interface PoultryListing {
  id: string;
  title: string;
  description: string;
  categoryId: CategoryId;
  breed: string;
  age: string;
  weight: string;
  price: number;
  isVaccinated: boolean;
  district: string;
  village: string;
  sellerName: string;
  phoneNumber: string;
  imageUrl: string;
  imageUrls?: string[];
  createdAtLabel: string;
}

export function getListingImages(listing: PoultryListing): string[] {
  if (listing.imageUrls && listing.imageUrls.length > 0) {
    return listing.imageUrls;
  }
  return listing.imageUrl ? [listing.imageUrl] : [];
}

export const CATEGORIES: PoultryCategory[] = [
  {
    id: 'nattu_kozhi',
    tamilName: 'நாட்டுக்கோழி',
    englishName: 'Nattu Kozhi',
  },
  {
    id: 'seval',
    tamilName: 'சேவல்',
    englishName: 'Seval',
  },
  {
    id: 'kozhi_kunju',
    tamilName: 'கோழிக்குஞ்சு',
    englishName: 'Kozhi Kunju / Chicks',
  },
  {
    id: 'muttai',
    tamilName: 'முட்டை',
    englishName: 'Muttai / Eggs',
  },
  {
    id: 'feed_cages',
    tamilName: 'தீவனம் & கூண்டு',
    englishName: 'Feed & Cages',
  },
];

export const BREEDS: string[] = [
  'சிறுவிடை (Siruvidai)',
  'பெருவிடை (Peruvidai)',
  'கடக்நாத் / கருங்கோழி (Kadaknath)',
  'அசில் / கட்டு சேவல் (Aseel)',
  'கிரிராஜா (Giriraja)',
  'காவேரி (Kaveri)',
  'கிராமப்ரியா (Gramapriya)',
  'பிற இனம் / பொருட்கள் (Other)',
];

export const TN_DISTRICTS: TnDistrict[] = [
  { english: 'Coimbatore', tamil: 'கோயம்புத்தூர்' },
  { english: 'Madurai', tamil: 'மதுரை' },
  { english: 'Erode', tamil: 'ஈரோடு' },
  { english: 'Salem', tamil: 'சேலம்' },
  { english: 'Namakkal', tamil: 'நாமக்கல்' },
  { english: 'Tiruppur', tamil: 'திருப்பூர்' },
  { english: 'Tiruchirappalli', tamil: 'திருச்சிராப்பள்ளி' },
  { english: 'Thanjavur', tamil: 'தஞ்சாவூர்' },
  { english: 'Dindigul', tamil: 'திண்டுக்கல்' },
  { english: 'Tirunelveli', tamil: 'திருநெல்வேலி' },
  { english: 'Chennai', tamil: 'சென்னை' },
  { english: 'Vellore', tamil: 'வேலூர்' },
  { english: 'Virudhunagar', tamil: 'விருதுநகர்' },
  { english: 'Karur', tamil: 'கரூர்' },
  { english: 'Pudukkottai', tamil: 'புதுக்கோட்டை' },
  { english: 'Sivaganga', tamil: 'சிவகங்கை' },
  { english: 'Ramanathapuram', tamil: 'இராமநாதபுரம்' },
  { english: 'Thoothukudi', tamil: 'தூத்துக்குடி' },
  { english: 'Kanyakumari', tamil: 'கன்னியாகுமரி' },
  { english: 'Cuddalore', tamil: 'கடலூர்' },
  { english: 'Villupuram', tamil: 'விழுப்புரம்' },
  { english: 'Kallakurichi', tamil: 'கள்ளக்குறிச்சி' },
  { english: 'Krishnagiri', tamil: 'கிருஷ்ணகிரி' },
  { english: 'Dharmapuri', tamil: 'தர்மபுரி' },
  { english: 'Tiruvannamalai', tamil: 'திருவண்ணாமலை' },
  { english: 'Kancheepuram', tamil: 'காஞ்சிபுரம்' },
  { english: 'Chengalpattu', tamil: 'செங்கல்பட்டு' },
  { english: 'Tiruvallur', tamil: 'திருவள்ளூர்' },
  { english: 'Ranipet', tamil: 'ராணிப்பேட்டை' },
  { english: 'Tirupattur', tamil: 'திருப்பத்தூர்' },
  { english: 'Nagapattinam', tamil: 'நாகப்பட்டினம்' },
  { english: 'Mayiladuthurai', tamil: 'மயிலாடுதுறை' },
  { english: 'Thiruvarur', tamil: 'திருவாரூர்' },
  { english: 'Ariyalur', tamil: 'அரியலூர்' },
  { english: 'Perambalur', tamil: 'பெரம்பலூர்' },
  { english: 'Tenkasi', tamil: 'தென்காசி' },
  { english: 'Theni', tamil: 'தேனி' },
  { english: 'The Nilgiris', tamil: 'நீலகிரி' },
];

export const INITIAL_LISTINGS: PoultryListing[] = [
  {
    id: 'nk-101',
    title: 'சுத்தமான சிறுவிடை தாய் நாட்டுக்கோழி (Healthy Siruvidai Country Hen)',
    description:
      'தோட்டத்தில் மேய்ச்சல் முறையில் வளர்க்கப்பட்ட ஆரோக்கியமான சிறுவிடை நாட்டுக்கோழி. முட்டை இடும் பருவத்தில் உள்ளது. RDVK & F1 தடுப்பூசி முறையாக போடப்பட்டுள்ளது.',
    categoryId: 'nattu_kozhi',
    breed: 'சிறுவிடை (Siruvidai)',
    age: '9 மாதங்கள் (9 Months)',
    weight: '1.6 கிலோ (1.6 kg)',
    price: 850,
    isVaccinated: true,
    district: 'Coimbatore',
    village: 'பொள்ளாச்சி (Pollachi)',
    sellerName: 'செல்வம்',
    phoneNumber: '9842211045',
    imageUrl: '/src/assets/images/nattu_kozhi_hen_1796152392476.jpg',
    createdAtLabel: 'Today',
  },
  {
    id: 'sv-102',
    title: 'பெருவிடை கம்பீரமான கட்டு சேவல் (Peruvidai Breeding Seval)',
    description:
      'நல்ல எலும்பு மற்றும் உயரம் கொண்ட பெருவிடை இன சேவல். பண்ணை இனப்பெருக்கத்திற்கு (Breeding) மிகவும் ஏற்றது. கம்பு, சோளம் மற்றும் கீரை தீவனத்தில் வளர்க்கப்பட்டது.',
    categoryId: 'seval',
    breed: 'பெருவிடை (Peruvidai)',
    age: '14 மாதங்கள் (14 Months)',
    weight: '3.4 கிலோ (3.4 kg)',
    price: 2600,
    isVaccinated: true,
    district: 'Tiruppur',
    village: 'காங்கேயம் (Kangeyam)',
    sellerName: 'கார்த்திக் ராஜா',
    phoneNumber: '9894055210',
    imageUrl: '/src/assets/images/seval_rooster_1796152392774.jpg',
    createdAtLabel: 'Today',
  },
  {
    id: 'kk-103',
    title: '1 மாத தடுப்பூசி போட்ட நாட்டுக் கோழிக்குஞ்சுகள் (10 Nos Batch)',
    description:
      '30 நாட்கள் ஆன சிறுவிடை மற்றும் பெருவிடை கலப்பின கோழிக்குஞ்சுகள். F1 மற்றும் லசோட்டா தடுப்பூசி போடப்பட்டு ஆரோக்கியமாக உள்ளன. 10 குஞ்சுகள் கொண்ட தொகுப்பு விலை.',
    categoryId: 'kozhi_kunju',
    breed: 'சிறுவிடை (Siruvidai)',
    age: '1 மாதம் (4 Weeks)',
    weight: '280 கிராம் / குஞ்சு',
    price: 1200,
    isVaccinated: true,
    district: 'Namakkal',
    village: 'ராசிபுரம் (Rasipuram)',
    sellerName: 'முருகேசன் பண்ணை',
    phoneNumber: '9443377890',
    imageUrl: '/src/assets/images/kozhi_kunju_chicks_1796152393836.jpg',
    createdAtLabel: 'Yesterday',
  },
  {
    id: 'mt-104',
    title: 'அடை மற்றும் உணவிற்கான தூய நாட்டுக்கோழி முட்டை (30 Eggs Tray)',
    description:
      'சேவலுடன் கூடிய தாய் கோழிகளிடம் இருந்து தினமும் சேகரிக்கப்படும் கருவுற்ற (Fertile) நாட்டுக்கோழி முட்டைகள். அடை வைக்கவும், சத்தான உணவிற்கும் சிறந்தது.',
    categoryId: 'muttai',
    breed: 'சிறுவிடை (Siruvidai)',
    age: 'தினசரி சேகரிப்பு (Fresh Daily)',
    weight: '30 முட்டைகள் (1 Tray)',
    price: 450,
    isVaccinated: true,
    district: 'Erode',
    village: 'பெருந்துறை (Perundurai)',
    sellerName: 'பழனிசாமி',
    phoneNumber: '9788844123',
    imageUrl: '/src/assets/images/nattu_muttai_eggs_1796152393617.jpg',
    createdAtLabel: 'Yesterday',
  },
  {
    id: 'fc-105',
    title: 'GI கம்பி கோழி கூண்டு + 25 கிலோ கம்பு மக்காச்சோள தீவனம்',
    description:
      'துருப்பிடிக்காத கனமான GI வலை கோழி கூண்டு (10 கோழிகள் வரை வளர்க்கலாம்) மற்றும் இயற்கை கம்பு, மக்காச்சோளம் கலந்த 25 கிலோ நாட்டுக்கோழி தீவன மூட்டை.',
    categoryId: 'feed_cages',
    breed: 'பிற இனம் / பொருட்கள் (Other)',
    age: 'புதியது (Brand New)',
    weight: '25 கிலோ தீவனம் + கூண்டு',
    price: 3400,
    isVaccinated: false,
    district: 'Madurai',
    village: 'மேலூர் (Melur)',
    sellerName: 'அழகர் வேளாண் அங்காடி',
    phoneNumber: '9865432109',
    imageUrl: '/src/assets/images/poultry_feed_cage_1796152393842.jpg',
    createdAtLabel: '2 days ago',
  },
  {
    id: 'nk-106',
    title: 'நாட்டுக்கோழி பண்ணை ஆரம்ப தொகுப்பு — தாய் கோழி + 10 குஞ்சுகள் + 30 முட்டைகள்',
    description:
      'சிறு விவசாயிகள் பண்ணை தொடங்க ஏற்ற முழுமையான நாட்டுக்கோழி தொகுப்பு. 1 ஆரோக்கியமான சிறுவிடை தாய் கோழி, 10 தடுப்பூசி போடப்பட்ட குஞ்சுகள் மற்றும் 30 அடை முட்டைகள் அடங்கும்.',
    categoryId: 'nattu_kozhi',
    breed: 'சிறுவிடை (Siruvidai)',
    age: 'தாய் கோழி (9M) + குஞ்சுகள் (1M)',
    weight: 'முழு தொகுப்பு (Complete Farm Lot)',
    price: 2350,
    isVaccinated: true,
    district: 'Salem',
    village: 'ஆத்தூர் (Attur)',
    sellerName: 'தமிழ்ச்செல்வன் பண்ணை',
    phoneNumber: '9843099812',
    imageUrl: '/src/assets/images/nattu_kozhi_hen_1796152392476.jpg',
    imageUrls: [
      '/src/assets/images/nattu_kozhi_hen_1796152392476.jpg',
      '/src/assets/images/kozhi_kunju_chicks_1796152393836.jpg',
      '/src/assets/images/nattu_muttai_eggs_1796152393617.jpg',
    ],
    createdAtLabel: 'Today',
  },
];
