import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  getListingImages,
  LanguageMode,
  PoultryListing,
} from '../data/poultryData';
import { ImageLightbox } from './ImageLightbox';

interface ListingDetailModalProps {
  listing: PoultryListing;
  language: LanguageMode;
  onClose: () => void;
}

export const ListingDetailModal: React.FC<ListingDetailModalProps> = ({
  listing,
  language,
  onClose,
}) => {
  const images = getListingImages(listing);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [failedUrls, setFailedUrls] = useState<Record<number, boolean>>({});
  const swipeStartXRef = useRef<number | null>(null);
  const didSwipeRef = useRef(false);

  const category =
    CATEGORIES.find((c) => c.id === listing.categoryId) ?? CATEGORIES[0];

  const cleanDigits = listing.phoneNumber.replace(/\D/g, '').slice(-10);
  const tamilWhatsAppMessage = `வணக்கம் ${listing.sellerName}! நாட்டுக்கோழி சந்தை செயலியில் உங்கள் "${listing.title}" (${listing.breed}, ₹${listing.price}) விளம்பரத்தை பார்த்தேன். இது விற்பனைக்கு உள்ளதா?`;
  const whatsappHref = `https://wa.me/91${cleanDigits}?text=${encodeURIComponent(
    tamilWhatsAppMessage
  )}`;
  const telHref = `tel:+91${cleanDigits}`;

  const categoryLabel =
    language === 'ta'
      ? category.tamilName
      : language === 'en'
      ? category.englishName
      : `${category.tamilName} (${category.englishName})`;

  const goToPhoto = (nextIndex: number) => {
    if (images.length <= 1) return;
    setActivePhotoIndex((nextIndex + images.length) % images.length);
  };

  const handleCarouselTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    swipeStartXRef.current = e.touches[0].clientX;
    didSwipeRef.current = false;
  };

  const handleCarouselTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (swipeStartXRef.current === null || images.length <= 1) return;
    const dx = e.changedTouches[0].clientX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (Math.abs(dx) > 40) {
      didSwipeRef.current = true;
      if (dx < 0) {
        goToPhoto(activePhotoIndex + 1);
      } else {
        goToPhoto(activePhotoIndex - 1);
      }
    }
  };

  const handleOpenLightbox = () => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    if (images.length > 0 && !failedUrls[activePhotoIndex]) {
      setLightboxOpen(true);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/60 backdrop-blur-xs md:items-center md:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="listing-detail-title"
        onClick={() => {
          if (!lightboxOpen) onClose();
        }}
      >
        <div
          className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl md:rounded-3xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top bar */}
          <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5">
            <span className="text-sm font-semibold text-stone-700 truncate">
              {categoryLabel}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close listing details"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-red-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Scrollable body */}
          <div className="overflow-y-auto px-5 pb-6 pt-4">
            {/* Interactive Image Carousel (Tap any photo to open Lightbox) */}
            <div
              onTouchStart={handleCarouselTouchStart}
              onTouchEnd={handleCarouselTouchEnd}
              className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-stone-200 bg-amber-50"
            >
              {images.length > 0 && !failedUrls[activePhotoIndex] ? (
                <button
                  type="button"
                  onClick={handleOpenLightbox}
                  aria-label="View full-screen photo"
                  className="group relative block h-full w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-red-700"
                >
                  <img
                    src={images[activePhotoIndex]}
                    alt={`${listing.title} - ${activePhotoIndex + 1}`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedUrls((prev) => ({
                        ...prev,
                        [activePhotoIndex]: true,
                      }))
                    }
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.01]"
                  />

                  <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-black/65 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs">
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Zoom</span>
                  </span>
                </button>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
                  <img
                    src="/assets/aistudio/WhatsApp_Image_2026-12-02_at_12.40.15_AM_1beae101.jpeg"
                    alt="Nattu Kozhi Sandhai"
                    className="h-20 w-20 rounded-2xl object-cover"
                  />
                  <span className="text-sm font-semibold text-stone-600">
                    {listing.breed}
                  </span>
                </div>
              )}

              {images.length > 1 && (
                <>
                  <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-black/65 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-xs tabular-nums">
                    {activePhotoIndex + 1} / {images.length}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goToPhoto(activePhotoIndex - 1);
                    }}
                    aria-label="Previous photo"
                    className="absolute left-2.5 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-colors hover:bg-black/75"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goToPhoto(activePhotoIndex + 1);
                    }}
                    aria-label="Next photo"
                    className="absolute right-2.5 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-colors hover:bg-black/75"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip when multiple photos exist */}
            {images.length > 1 && (
              <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-1">
                {images.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    aria-label={`Show photo ${idx + 1}`}
                    className={`h-14 w-18 shrink-0 overflow-hidden rounded-xl border-2 transition-opacity ${
                      idx === activePhotoIndex
                        ? 'border-red-700 opacity-100'
                        : 'border-transparent opacity-65 hover:opacity-95'
                    }`}
                  >
                    <img
                      src={src}
                      alt={`${listing.title} thumbnail ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="mt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-3xl font-extrabold tracking-tight text-red-700 tabular-nums">
                  ₹{listing.price.toLocaleString('en-IN')}
                </p>
                <span className="text-xs font-medium text-stone-500">
                  {listing.createdAtLabel}
                </span>
              </div>

              <h2
                id="listing-detail-title"
                className="mt-1.5 text-xl font-bold leading-snug text-stone-900"
              >
                {listing.title}
              </h2>

              <div className="mt-2.5 flex items-center gap-1.5 text-sm font-medium text-stone-700">
                <MapPin className="h-4 w-4 shrink-0 text-red-700" />
                <span>
                  {listing.village}, {listing.district}, Tamil Nadu
                </span>
              </div>
            </div>

            {/* Specs Table */}
            <div className="mt-5 rounded-2xl border border-stone-200 bg-stone-50/70 p-4">
              <dl className="divide-y divide-stone-200 text-sm">
                <div className="flex items-center justify-between py-2.5">
                  <dt className="font-medium text-stone-500">
                    {language === 'en' ? 'Breed / Inam' : 'இனம் (Breed)'}
                  </dt>
                  <dd className="font-semibold text-stone-900 text-right">
                    {listing.breed}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="font-medium text-stone-500">
                    {language === 'en' ? 'Age' : 'வயது (Age)'}
                  </dt>
                  <dd className="font-semibold text-stone-900 text-right">
                    {listing.age}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="font-medium text-stone-500">
                    {language === 'en' ? 'Weight / Quantity' : 'எடை / அளவு (Weight)'}
                  </dt>
                  <dd className="font-semibold text-stone-900 text-right">
                    {listing.weight}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="font-medium text-stone-500">
                    {language === 'en'
                      ? 'Vaccination Status'
                      : 'தடுப்பூசி (Vaccinated)'}
                  </dt>
                  <dd className="flex items-center gap-1.5 font-semibold">
                    {listing.isVaccinated ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-green-700" />
                        <span className="text-green-800">
                          ஆம் — போடப்பட்டது (Yes)
                        </span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="h-4 w-4 text-stone-500" />
                        <span className="text-stone-700">இல்லை (No)</span>
                      </>
                    )}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="font-medium text-stone-500">
                    {language === 'en' ? 'Seller' : 'விற்பனையாளர் (Seller)'}
                  </dt>
                  <dd className="font-semibold text-stone-900">
                    {listing.sellerName}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-5">
              <h3 className="text-sm font-bold text-stone-900">
                {language === 'en'
                  ? 'Description'
                  : 'விளம்பர விவரம் (Description)'}
              </h3>
              <p className="mt-1.5 text-base leading-relaxed text-stone-700">
                {listing.description}
              </p>
            </div>

            <div className="mt-5 rounded-xl border border-teal-200 bg-teal-50/70 p-3.5">
              <p className="text-xs font-semibold text-teal-900">
                WhatsApp Pre-filled Tamil Message:
              </p>
              <p className="mt-1 text-sm text-teal-950">{tamilWhatsAppMessage}</p>
            </div>
          </div>

          {/* Sticky Bottom Action Bar: Big Call Seller & WhatsApp Buttons */}
          <div className="grid grid-cols-2 gap-3 border-t border-stone-200 bg-white px-5 py-3.5">
            <a
              href={telHref}
              className="flex min-h-[54px] items-center justify-center gap-2.5 rounded-2xl bg-green-700 px-4 py-3 text-white shadow-sm transition-colors hover:bg-green-800 focus-visible:outline-2 focus-visible:outline-green-900"
            >
              <Phone className="h-5 w-5 shrink-0" />
              <span className="text-sm font-bold leading-tight text-left">
                அழைக்கவும்
                <span className="block text-xs font-medium text-green-100">
                  Call Seller
                </span>
              </span>
            </a>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[54px] items-center justify-center gap-2.5 rounded-2xl bg-teal-700 px-4 py-3 text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-teal-900"
            >
              <MessageCircle className="h-5 w-5 shrink-0" />
              <span className="text-sm font-bold leading-tight text-left">
                வாட்ஸ்அப்
                <span className="block text-xs font-medium text-teal-100">
                  WhatsApp
                </span>
              </span>
            </a>
          </div>
        </div>
      </div>

      {lightboxOpen && images.length > 0 && (
        <ImageLightbox
          images={images}
          initialIndex={activePhotoIndex}
          title={listing.title}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </>
  );
};
