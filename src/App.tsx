import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Plus,
  Search,
  Store,
} from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  getListingImages,
  INITIAL_LISTINGS,
  LanguageMode,
  PoultryListing,
  TN_DISTRICTS,
} from './data/poultryData';
import { ListingDetailModal } from './components/ListingDetailModal';
import { PostAdView } from './components/PostAdView';

type AppTab = 'marketplace' | 'post';

const STORAGE_KEY = 'nattu_kozhi_sandhai_listings_v1';

interface ListingCardItemProps {
  listing: PoultryListing;
  language: LanguageMode;
  onSelect: (item: PoultryListing) => void;
}

const ListingCardItem: React.FC<ListingCardItemProps> = ({
  listing,
  language,
  onSelect,
}) => {
  const [imgError, setImgError] = useState(false);
  const photoCount = getListingImages(listing).length;
  const category =
    CATEGORIES.find((c) => c.id === listing.categoryId) ?? CATEGORIES[0];

  const categoryText =
    language === 'ta'
      ? category.tamilName
      : language === 'en'
      ? category.englishName
      : `${category.tamilName} (${category.englishName})`;

  return (
    <article
      onClick={() => onSelect(listing)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(listing);
        }
      }}
      tabIndex={0}
      role="button"
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-red-700"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-amber-50">
        {!imgError && listing.imageUrl ? (
          <img
            src={listing.imageUrl}
            alt={listing.title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
            <img
              src="/assets/aistudio/WhatsApp_Image_2026-12-02_at_12.40.15_AM_1beae101.jpeg"
              alt="Nattu Kozhi Sandhai"
              className="h-16 w-16 rounded-xl object-cover"
            />
            <span className="text-xs font-semibold text-stone-600">
              {listing.breed}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-2xl font-extrabold tracking-tight text-red-700 tabular-nums">
            ₹{listing.price.toLocaleString('en-IN')}
          </span>
          {listing.isVaccinated && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-800 whitespace-nowrap shrink-0">
              <CheckCircle2 className="h-3.5 w-3.5 text-green-700" />
              {language === 'en' ? 'Vaccinated' : 'தடுப்பூசி'}
            </span>
          )}
        </div>

        <h3 className="mt-1.5 line-clamp-2 text-base font-bold leading-snug text-stone-900">
          {listing.title}
        </h3>

        <p className="mt-2 text-xs font-medium text-stone-600">
          {categoryText} <span aria-hidden="true">·</span> {listing.breed}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-sm text-stone-700">
          <span className="inline-flex items-center gap-1.5 truncate font-medium">
            <MapPin className="h-4 w-4 shrink-0 text-stone-500" />
            <span className="truncate">
              {listing.village}, {listing.district}
            </span>
          </span>
          <span className="text-xs text-stone-400 whitespace-nowrap shrink-0 tabular-nums">
            {photoCount > 1 ? `${photoCount} photos · ` : ''}
            {listing.createdAtLabel}
          </span>
        </div>
      </div>
    </article>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('marketplace');
  const [language, setLanguage] = useState<LanguageMode>('both');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | CategoryId>(
    'ALL'
  );
  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedListing, setSelectedListing] = useState<PoultryListing | null>(
    null
  );

  const [listings, setListings] = useState<PoultryListing[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PoultryListing[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingIds = new Set(parsed.map((item) => item.id));
          const newDefaults = INITIAL_LISTINGS.filter(
            (item) => !existingIds.has(item.id)
          );
          return [...parsed, ...newDefaults];
        }
      }
    } catch {
      // Fallback to initial listings
    }
    return INITIAL_LISTINGS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
    } catch {
      // Ignore storage quota errors
    }
  }, [listings]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (selectedCategory !== 'ALL' && item.categoryId !== selectedCategory) {
        return false;
      }
      if (selectedDistrict !== 'ALL' && item.district !== selectedDistrict) {
        return false;
      }
      if (q) {
        const haystack =
          `${item.title} ${item.breed} ${item.village} ${item.district} ${item.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [listings, selectedCategory, selectedDistrict, searchQuery]);

  const handleAddListing = (newAd: PoultryListing) => {
    setListings((prev) => [newAd, ...prev]);
    setSelectedCategory('ALL');
    setSelectedDistrict('ALL');
    setActiveTab('marketplace');
    setSelectedListing(newAd);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-stone-50 text-stone-900 pb-20 md:pb-12">
      {/* Three-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 md:gap-8 px-4 py-2.5 sm:px-6 sm:py-3">
          {/* Zone 1: Brand wordmark (single line, no descriptor/subtitle clutter) */}
          <button
            type="button"
            onClick={() => setActiveTab('marketplace')}
            className="flex min-w-0 items-center gap-2 sm:gap-2.5 text-left whitespace-nowrap focus-visible:outline-2 focus-visible:outline-red-700"
          >
            <img
              src="/assets/aistudio/WhatsApp_Image_2026-12-02_at_12.40.15_AM_1beae101.jpeg"
              alt="Nattu Kozhi Sandhai icon"
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg object-cover border border-stone-200 shrink-0"
            />
            <span className="truncate text-base sm:text-lg font-extrabold tracking-tight text-stone-900">
              நாட்டுக்கோழி சந்தை
            </span>
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-semibold text-stone-600"
          >
            <button
              type="button"
              onClick={() => setActiveTab('marketplace')}
              className={`py-1.5 transition-colors whitespace-nowrap shrink-0 hover:text-stone-900 ${
                activeTab === 'marketplace'
                  ? 'text-red-700 underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              Marketplace
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('post')}
              className={`py-1.5 transition-colors whitespace-nowrap shrink-0 hover:text-stone-900 ${
                activeTab === 'post'
                  ? 'text-red-700 underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              Post Ad
            </button>
          </nav>

          {/* Zone 3: Single primary CTA (compact on mobile, full label on sm+) */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('post')}
              className="inline-flex min-h-[44px] items-center gap-1 sm:gap-1.5 rounded-xl bg-red-700 px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white transition-colors hover:bg-red-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-red-900"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span className="sm:hidden">விற்க</span>
              <span className="hidden sm:inline">விளம்பரம் போடு</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:pt-8">
        {activeTab === 'marketplace' && (
          <div className="space-y-6">
            {/* Marketplace Header & District / Language Toolbar */}
            <section className="rounded-3xl border border-stone-200 bg-white p-5 sm:p-7">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold text-stone-500">
                    Tamil Nadu Poultry &amp; Hens Marketplace · தமிழ்நாடு கோழி விற்பனை
                  </p>
                  <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-stone-900 text-balance sm:text-3xl">
                    {language === 'en'
                      ? 'Buy & Sell Nattu Kozhi, Seval, Chicks & Country Eggs'
                      : 'நாட்டுக்கோழி, சேவல், குஞ்சுகள் & முட்டை நேரடி விற்பனை'}
                  </h1>
                </div>

                {/* Language Switcher inside Workspace Toolbar */}
                <div
                  role="group"
                  aria-label="Language selection"
                  className="inline-flex self-start rounded-xl bg-stone-100 p-1 shrink-0"
                >
                  {(
                    [
                      { id: 'both', label: 'தமிழ் + EN' },
                      { id: 'ta', label: 'தமிழ்' },
                      { id: 'en', label: 'English' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLanguage(opt.id)}
                      className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                        language === opt.id
                          ? 'bg-white text-stone-900 shadow-xs'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* District Filter Dropdown & Search */}
              <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-12">
                <div className="md:col-span-5">
                  <label htmlFor="district-filter" className="sr-only">
                    Filter by Tamil Nadu District
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-red-700" />
                    <select
                      id="district-filter"
                      value={selectedDistrict}
                      onChange={(e) => setSelectedDistrict(e.target.value)}
                      className="min-h-[48px] w-full rounded-xl border border-stone-300 bg-stone-50 pl-10 pr-4 text-sm font-semibold text-stone-900 focus:border-red-700 focus:bg-white focus:outline-none"
                    >
                      <option value="ALL">
                        {language === 'en'
                          ? 'All Tamil Nadu Districts (38)'
                          : 'அனைத்து தமிழ்நாடு மாவட்டங்கள் (All Districts)'}
                      </option>
                      {TN_DISTRICTS.map((d) => (
                        <option key={d.english} value={d.english}>
                          {d.tamil} / {d.english}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="md:col-span-7">
                  <label htmlFor="poultry-search" className="sr-only">
                    Search breed, village, or title
                  </label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
                    <input
                      id="poultry-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        language === 'en'
                          ? 'Search breed (Siruvidai, Peruvidai, Kadaknath) or village...'
                          : 'இனம் (சிறுவிடை, பெருவிடை, கடக்நாத்) அல்லது ஊர் தேடுங்கள்...'
                      }
                      className="min-h-[48px] w-full rounded-xl border border-stone-300 bg-stone-50 pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-500 focus:border-red-700 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Category Filter Chips / Buttons */}
              <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('ALL')}
                  className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === 'ALL'
                      ? 'bg-red-700 text-white'
                      : 'bg-stone-100 text-stone-800 hover:bg-stone-200'
                  }`}
                >
                  {language === 'en' ? 'All Categories' : 'அனைத்தும் (All)'}
                </button>
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.id;
                  const label =
                    language === 'ta'
                      ? cat.tamilName
                      : language === 'en'
                      ? cat.englishName
                      : `${cat.tamilName} (${cat.englishName})`;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-red-700 text-white'
                          : 'bg-stone-100 text-stone-800 hover:bg-stone-200'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Results Count Bar */}
            <div className="flex items-center justify-between px-1">
              <p className="text-sm font-semibold text-stone-600 tabular-nums">
                {filteredListings.length}{' '}
                {language === 'en'
                  ? 'listings available'
                  : 'விளம்பரங்கள் உள்ளன'}
              </p>
              {(selectedCategory !== 'ALL' ||
                selectedDistrict !== 'ALL' ||
                searchQuery.trim() !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('ALL');
                    setSelectedDistrict('ALL');
                    setSearchQuery('');
                  }}
                  className="text-sm font-bold text-red-700 hover:underline"
                >
                  {language === 'en' ? 'Reset filters' : 'வடிகட்டலை நீக்கு (Reset)'}
                </button>
              )}
            </div>

            {/* Feed Grid */}
            {filteredListings.length === 0 ? (
              <div className="rounded-3xl border border-stone-200 bg-white px-6 py-14 text-center">
                <p className="text-lg font-bold text-stone-800">
                  {language === 'en'
                    ? 'No poultry listings match this filter.'
                    : 'இந்த பிரிவில் விளம்பரங்கள் இல்லை.'}
                </p>
                <p className="mt-1.5 text-sm text-stone-600">
                  {language === 'en'
                    ? 'Try choosing another Tamil Nadu district or post your own ad.'
                    : 'வேறு மாவட்டத்தைத் தேர்வு செய்யவும் அல்லது புதிய விளம்பரம் போடவும்.'}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('post')}
                  className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-red-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-800"
                >
                  <Plus className="h-4 w-4" />
                  <span>விளம்பரம் போடு (Post Ad)</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredListings.map((item) => (
                  <ListingCardItem
                    key={item.id}
                    listing={item}
                    language={language}
                    onSelect={setSelectedListing}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'post' && (
          <PostAdView
            language={language}
            onAddListing={handleAddListing}
            onCancel={() => setActiveTab('marketplace')}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (Compact <= 60px, under 15% mobile viewport cap) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-15 grid-cols-2 border-t border-stone-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        <button
          type="button"
          onClick={() => setActiveTab('marketplace')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
            activeTab === 'marketplace' ? 'text-red-700' : 'text-stone-600'
          }`}
        >
          <Store className="h-5 w-5" />
          <span>சந்தை (Marketplace)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('post')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
            activeTab === 'post' ? 'text-red-700' : 'text-stone-600'
          }`}
        >
          <Plus className="h-5 w-5" />
          <span>விளம்பரம் போடு (Post Ad)</span>
        </button>
      </nav>

      {/* Listing Detail Modal */}
      {selectedListing && (
        <ListingDetailModal
          listing={selectedListing}
          language={language}
          onClose={() => setSelectedListing(null)}
        />
      )}
    </div>
  );
}
