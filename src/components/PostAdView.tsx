import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  Mic,
  Square,
  Upload,
  X,
} from 'lucide-react';
import {
  BREEDS,
  CATEGORIES,
  CategoryId,
  LanguageMode,
  PoultryListing,
  TN_DISTRICTS,
} from '../data/poultryData';

interface PostAdViewProps {
  language: LanguageMode;
  onAddListing: (listing: PoultryListing) => void;
  onCancel: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechFieldTarget = 'title' | 'description' | null;

const CATEGORY_SAMPLE_PHOTOS: Record<CategoryId, string> = {
  nattu_kozhi: '/src/assets/images/nattu_kozhi_hen_1796152392476.jpg',
  seval: '/src/assets/images/seval_rooster_1796152392774.jpg',
  kozhi_kunju: '/src/assets/images/kozhi_kunju_chicks_1796152393836.jpg',
  muttai: '/src/assets/images/nattu_muttai_eggs_1796152393617.jpg',
  feed_cages: '/src/assets/images/poultry_feed_cage_1796152393842.jpg',
};

export const PostAdView: React.FC<PostAdViewProps> = ({
  language,
  onAddListing,
  onCancel,
}) => {
  const [categoryId, setCategoryId] = useState<CategoryId>('nattu_kozhi');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [breed, setBreed] = useState(BREEDS[0]);
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [price, setPrice] = useState('');
  const [isVaccinated, setIsVaccinated] = useState(true);
  const [district, setDistrict] = useState(TN_DISTRICTS[0].english);
  const [village, setVillage] = useState('');
  const [sellerName, setSellerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [voiceNotice, setVoiceNotice] = useState<string>('');
  const [listeningField, setListeningField] = useState<SpeechFieldTarget>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopVoice = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if already ended
      }
      recognitionRef.current = null;
    }
    setListeningField(null);
  };

  const startTamilVoice = (target: 'title' | 'description') => {
    setVoiceNotice('');
    if (listeningField === target) {
      stopVoice();
      return;
    }

    stopVoice();

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNotice(
        'உங்கள் உலாவியில் Tamil Web Speech API ஆதரவு இல்லை. Flutter செயலியில் speech_to_text (ta-IN) நேரடியாக வேலை செய்யும். கீழே மாதிரி தமிழ் வாசகத்தை சேர்க்கலாம்.'
      );
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'ta-IN';
      recognition.interimResults = true;
      recognition.continuous = false;

      const baseText =
        target === 'title' ? title.trim() : description.trim();

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += event.results[i][0].transcript;
        }
        const combined = baseText
          ? `${baseText} ${transcript.trim()}`
          : transcript.trim();
        if (target === 'title') {
          setTitle(combined);
        } else {
          setDescription(combined);
        }
      };

      recognition.onerror = (event) => {
        setListeningField(null);
        setVoiceNotice(
          `தமிழ் குரல் பதிவு பிழை (${event.error}). மைக்ரோஃபோன் அனுமதியைச் சரிபார்க்கவும் அல்லது மாதிரி தமிழ் உரையைப் பயன்படுத்தவும்.`
        );
      };

      recognition.onend = () => {
        setListeningField(null);
      };

      recognitionRef.current = recognition;
      setListeningField(target);
      recognition.start();
    } catch {
      setListeningField(null);
      setVoiceNotice(
        'மைக்ரோஃபோன் தொடங்க முடியவில்லை. Flutter Android/iOS செயலியில் ta-IN speech_to_text முழுமையாக செயல்படும்.'
      );
    }
  };

  const applySampleTamilSpeech = (target: 'title' | 'description') => {
    if (target === 'title') {
      setTitle('8 மாத ஆரோக்கியமான சிறுவிடை நாட்டுக்கோழி விற்பனைக்கு');
    } else {
      setDescription(
        'தோட்டத்தில் இயற்கை தீவனம் மற்றும் கம்பு சாப்பிட்டு வளர்ந்த சுத்தமான நாட்டுக்கோழி. தடுப்பூசி முறையாக போடப்பட்டுள்ளது. நேரில் வந்து பார்த்து வாங்கலாம்.'
      );
    }
    setVoiceNotice('');
  };

  const compressImageFile = (file: File): Promise<string> =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        if (!result) {
          resolve('');
          return;
        }
        const img = new Image();
        img.onload = () => {
          const maxDim = 1200;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(result);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = () => resolve(result);
        img.src = result;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const remainingSlots = Math.max(0, 15 - imagePreviews.length);
    const selectedFiles = files.slice(0, remainingSlots);
    const compressed = await Promise.all(selectedFiles.map(compressImageFile));
    const valid = compressed.filter(Boolean);
    if (valid.length > 0) {
      setImagePreviews((prev) => [...prev, ...valid].slice(0, 15));
    }
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const parsedPrice = Number(price);
    const digits = phoneNumber.replace(/\D/g, '');

    if (!title.trim()) {
      setErrorMsg('தலைப்பை உள்ளிடவும் (Please enter an ad title).');
      return;
    }
    if (!parsedPrice || parsedPrice <= 0) {
      setErrorMsg('சரியான விலையை ₹-இல் உள்ளிடவும் (Enter a valid price in ₹).');
      return;
    }
    if (!village.trim()) {
      setErrorMsg('கிராமம் / ஊர் பெயரை உள்ளிடவும் (Enter village/area name).');
      return;
    }
    if (digits.length < 10) {
      setErrorMsg('10 இலக்க மொபைல் எண்ணை உள்ளிடவும் (Enter a 10-digit phone number).');
      return;
    }

    const newListing: PoultryListing = {
      id: `ad-${Date.now()}`,
      title: title.trim(),
      description:
        description.trim() ||
        'ஆரோக்கியமான நாட்டுக்கோழி விற்பனைக்கு உள்ளது. மேலும் விவரங்களுக்கு அழைக்கவும்.',
      categoryId,
      breed,
      age: age.trim() || '6 மாதங்கள் (6 Months)',
      weight: weight.trim() || '1.5 கிலோ (1.5 kg)',
      price: Math.round(parsedPrice),
      isVaccinated,
      district,
      village: village.trim(),
      sellerName: sellerName.trim() || 'விவசாயி (Farmer)',
      phoneNumber: digits.slice(-10),
      imageUrl: imagePreviews[0] || CATEGORY_SAMPLE_PHOTOS[categoryId],
      imageUrls:
        imagePreviews.length > 0
          ? imagePreviews
          : [CATEGORY_SAMPLE_PHOTOS[categoryId]],
      createdAtLabel: 'Just now',
    };

    stopVoice();
    onAddListing(newListing);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">
              {language === 'en'
                ? 'Post Poultry Ad'
                : 'புதிய கோழி விளம்பரம் போடு (Post Ad)'}
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              {language === 'en'
                ? 'Tap the microphone next to Title or Description to dictate in Tamil (ta-IN).'
                : 'தலைப்பு மற்றும் விவரம் அருகே உள்ள மைக் பட்டனை அழுத்தி தமிழில் பேசலாம் (ta-IN).'}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100 whitespace-nowrap shrink-0"
          >
            {language === 'en' ? 'Back to Feed' : 'திரும்பிச் செல்'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Photo Upload (Multi-photo up to 15) */}
          <div>
            <label className="block text-sm font-bold text-stone-900">
              புகைப்படங்கள் சேர்க்கவும் (Upload Photos — Max 15)
            </label>
            <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="h-36 w-full overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 sm:w-48 shrink-0">
                <img
                  src={imagePreviews[0] || CATEGORY_SAMPLE_PHOTOS[categoryId]}
                  alt="Selected poultry preview"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col gap-2.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={imagePreviews.length >= 15}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-stone-300 bg-stone-50 px-5 py-2.5 text-sm font-bold text-stone-800 transition-colors hover:bg-stone-100 disabled:opacity-50"
                >
                  <Upload className="h-4 w-4 text-red-700" />
                  <span>
                    புகைப்படம் தேர்வு செய்க ({imagePreviews.length}/15)
                  </span>
                </button>
                <p className="text-xs text-stone-500">
                  {imagePreviews.length > 0
                    ? `${imagePreviews.length} புகைப்படங்கள் இணைக்கப்பட்டன.`
                    : 'புகைப்படம் தேர்ந்தெடுக்காவிட்டால் பிரிவிற்கேற்ற மாதிரி படம் பயன்படுத்தப்படும்.'}
                </p>
              </div>
            </div>

            {imagePreviews.length > 0 && (
              <div className="mt-3 flex items-center gap-2.5 overflow-x-auto pb-1">
                {imagePreviews.map((src, idx) => (
                  <div
                    key={`${idx}-${src.slice(0, 24)}`}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-stone-200"
                  >
                    <img
                      src={src}
                      alt={`Upload preview ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setImagePreviews((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      aria-label={`Remove photo ${idx + 1}`}
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white hover:bg-black"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Category Selector */}
          <div>
            <label className="block text-sm font-bold text-stone-900">
              பிரிவு (Category)
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {CATEGORIES.map((cat) => {
                const active = categoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`min-h-[48px] rounded-xl border px-3 py-2 text-left text-sm font-semibold transition-colors ${
                      active
                        ? 'border-red-700 bg-red-700 text-white'
                        : 'border-stone-200 bg-stone-50 text-stone-800 hover:bg-stone-100'
                    }`}
                  >
                    <span className="block truncate">{cat.tamilName}</span>
                    <span
                      className={`block truncate text-xs ${
                        active ? 'text-red-100' : 'text-stone-500'
                      }`}
                    >
                      {cat.englishName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title with Tamil Voice-to-Text Mic */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="ad-title"
                className="block text-sm font-bold text-stone-900"
              >
                தலைப்பு (Title) *
              </label>
              <button
                type="button"
                onClick={() => applySampleTamilSpeech('title')}
                className="text-xs font-semibold text-amber-700 hover:underline"
              >
                மாதிரி தமிழ் தலைப்பு (Sample Tamil)
              </button>
            </div>
            <div className="mt-2 flex items-center gap-2.5">
              <input
                id="ad-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="எ.கா: 10 மாத சிறுவிடை நாட்டுக்கோழி விற்பனைக்கு"
                className="min-h-[52px] w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-red-700 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => startTamilVoice('title')}
                aria-label="Speak Title in Tamil (ta-IN)"
                title="தமிழில் பேச மைக் அழுத்தவும் (ta-IN)"
                className={`flex h-[52px] w-[62px] shrink-0 flex-col items-center justify-center rounded-xl border transition-colors ${
                  listeningField === 'title'
                    ? 'border-red-700 bg-red-700 text-white'
                    : 'border-amber-500 bg-amber-50 text-amber-900 hover:bg-amber-100'
                }`}
              >
                {listeningField === 'title' ? (
                  <Square className="h-5 w-5" />
                ) : (
                  <Mic className="h-5 w-5" />
                )}
                <span className="mt-0.5 text-[10px] font-bold">
                  {listeningField === 'title' ? 'நிறுத்து' : 'தமிழ்'}
                </span>
              </button>
            </div>
            {listeningField === 'title' && (
              <p className="mt-1.5 text-xs font-semibold text-red-700">
                கேட்கிறது... தமிழில் (ta-IN) பேசுங்கள்
              </p>
            )}
          </div>

          {voiceNotice && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
              {voiceNotice}
            </div>
          )}

          {/* Breed, Age, Weight, Price */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ad-breed"
                className="block text-sm font-bold text-stone-900"
              >
                இனம் (Breed / Inam)
              </label>
              <select
                id="ad-breed"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                className="mt-2 min-h-[50px] w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base text-stone-900 focus:border-red-700 focus:outline-none"
              >
                {BREEDS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ad-price"
                className="block text-sm font-bold text-stone-900"
              >
                விலை ₹ (Price in INR) *
              </label>
              <input
                id="ad-price"
                type="number"
                min={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="எ.கா: 850"
                className="mt-2 min-h-[50px] w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-base font-bold text-stone-900 tabular-nums focus:border-red-700 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ad-age"
                className="block text-sm font-bold text-stone-900"
              >
                வயது (Age)
              </label>
              <input
                id="ad-age"
                type="text"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="எ.கா: 8 மாதங்கள் (8 Months)"
                className="mt-2 min-h-[50px] w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-base text-stone-900 focus:border-red-700 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ad-weight"
                className="block text-sm font-bold text-stone-900"
              >
                எடை (Weight / Qty)
              </label>
              <input
                id="ad-weight"
                type="text"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="எ.கா: 1.8 கிலோ (1.8 kg)"
                className="mt-2 min-h-[50px] w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-base text-stone-900 focus:border-red-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Vaccination Status Yes / No Toggle */}
          <div>
            <span className="block text-sm font-bold text-stone-900">
              தடுப்பூசி போடப்பட்டதா? (Vaccination Status)
            </span>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsVaccinated(true)}
                className={`flex min-h-[50px] items-center justify-center gap-2 rounded-xl border text-base font-bold transition-colors ${
                  isVaccinated
                    ? 'border-green-700 bg-green-700 text-white'
                    : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-50'
                }`}
              >
                {isVaccinated && <Check className="h-5 w-5" />}
                <span>ஆம் (Yes)</span>
              </button>
              <button
                type="button"
                onClick={() => setIsVaccinated(false)}
                className={`flex min-h-[50px] items-center justify-center gap-2 rounded-xl border text-base font-bold transition-colors ${
                  !isVaccinated
                    ? 'border-stone-800 bg-stone-800 text-white'
                    : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-50'
                }`}
              >
                {!isVaccinated && <Check className="h-5 w-5" />}
                <span>இல்லை (No)</span>
              </button>
            </div>
          </div>

          {/* District & Village */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ad-district"
                className="block text-sm font-bold text-stone-900"
              >
                மாவட்டம் (District)
              </label>
              <select
                id="ad-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="mt-2 min-h-[50px] w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base text-stone-900 focus:border-red-700 focus:outline-none"
              >
                {TN_DISTRICTS.map((d) => (
                  <option key={d.english} value={d.english}>
                    {d.tamil} / {d.english}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ad-village"
                className="block text-sm font-bold text-stone-900"
              >
                கிராமம் / பகுதி (Village / Area) *
              </label>
              <input
                id="ad-village"
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="எ.கா: பொள்ளாச்சி (Pollachi)"
                className="mt-2 min-h-[50px] w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-base text-stone-900 focus:border-red-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Description with Tamil Voice-to-Text Mic */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="ad-description"
                className="block text-sm font-bold text-stone-900"
              >
                விவரம் (Description)
              </label>
              <button
                type="button"
                onClick={() => applySampleTamilSpeech('description')}
                className="text-xs font-semibold text-amber-700 hover:underline"
              >
                மாதிரி தமிழ் விவரம் (Sample Tamil)
              </button>
            </div>
            <div className="mt-2 flex items-start gap-2.5">
              <textarea
                id="ad-description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="கோழியின் ஆரோக்கியம், தீவனம், மற்றும் விவரங்களை தமிழில் சொல்லவும்..."
                className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-red-700 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => startTamilVoice('description')}
                aria-label="Speak Description in Tamil (ta-IN)"
                title="தமிழில் பேச மைக் அழுத்தவும் (ta-IN)"
                className={`flex h-[56px] w-[62px] shrink-0 flex-col items-center justify-center rounded-xl border transition-colors ${
                  listeningField === 'description'
                    ? 'border-red-700 bg-red-700 text-white'
                    : 'border-amber-500 bg-amber-50 text-amber-900 hover:bg-amber-100'
                }`}
              >
                {listeningField === 'description' ? (
                  <Square className="h-5 w-5" />
                ) : (
                  <Mic className="h-5 w-5" />
                )}
                <span className="mt-0.5 text-[10px] font-bold">
                  {listeningField === 'description' ? 'நிறுத்து' : 'தமிழ்'}
                </span>
              </button>
            </div>
            {listeningField === 'description' && (
              <p className="mt-1.5 text-xs font-semibold text-red-700">
                கேட்கிறது... தமிழில் (ta-IN) பேசுங்கள்
              </p>
            )}
          </div>

          {/* Seller Name & Mobile */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ad-seller"
                className="block text-sm font-bold text-stone-900"
              >
                விற்பனையாளர் பெயர் (Seller Name)
              </label>
              <input
                id="ad-seller"
                type="text"
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                placeholder="எ.கா: முருகன்"
                className="mt-2 min-h-[50px] w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-base text-stone-900 focus:border-red-700 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ad-phone"
                className="block text-sm font-bold text-stone-900"
              >
                மொபைல் / வாட்ஸ்அப் எண் (Phone & WhatsApp) *
              </label>
              <input
                id="ad-phone"
                type="tel"
                maxLength={10}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="9876543210"
                className="mt-2 min-h-[50px] w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-base font-semibold text-stone-900 tabular-nums focus:border-red-700 focus:outline-none"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-red-700 px-6 py-3.5 text-base font-extrabold text-white shadow-sm transition-colors hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-red-900"
          >
            <Camera className="h-5 w-5" />
            <span>விளம்பரத்தை வெளியிடு (Publish Ad)</span>
          </button>
        </form>
      </div>
    </div>
  );
};
