import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  Globe,
  MapPin,
  Star,
  Check,
  Sparkles,
  MessageSquareQuote,
} from 'lucide-react';
import { ExperienceReview, Language } from '../types';
import { EXPERIENCE_ITEMS } from '../data/experienceData';
import { translations } from '../utils/i18n';

interface ExperiencePageProps {
  currentLang: Language;
  onSwitchToFoodPage: () => void;
  onSwitchToCocktailPage: () => void;
  onOpenReservation?: () => void;
}

interface LiveExperiencePayload {
  rating?: string;
  reviewCount?: number;
  coverImage?: string;
  reviews: ExperienceReview[];
}

export const ExperiencePage: React.FC<ExperiencePageProps> = ({
  currentLang,
  onSwitchToFoodPage,
  onSwitchToCocktailPage,
}) => {
  const t = translations[currentLang];
  const isVi = currentLang === 'vi';
  const [liveData, setLiveData] = useState<Record<string, LiveExperiencePayload>>({});
  const [expandedReviews, setExpandedReviews] = useState<Record<string, boolean>>({});

  const toggleReviews = (airbnbId: string) => {
    setExpandedReviews((prev) => ({ ...prev, [airbnbId]: !prev[airbnbId] }));
  };

  // Hydrate latest cover photo, rating, review count, and top reviews from /api/airbnb-reviews/:id
  // Falls back seamlessly to the verified initialReviews bundled in experienceData.ts
  useEffect(() => {
    let active = true;
    EXPERIENCE_ITEMS.forEach(async (exp) => {
      try {
        const res = await fetch(`/api/airbnb-reviews/${exp.airbnbId}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!active || !data?.success) return;
        setLiveData((prev) => ({
          ...prev,
          [exp.airbnbId]: {
            rating: data.rating,
            reviewCount: data.reviewCount,
            coverImage: data.coverImage,
            reviews: Array.isArray(data.reviews) && data.reviews.length > 0 ? data.reviews : [],
          },
        }));
      } catch {
        // Silent fallback to bundled verified Airbnb reviews
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const bookingUrl = isVi ? 'https://zalo.me/0964023683' : 'https://wa.me/84964023683';

  return (
    <div
      className="w-full text-[#f2f3f5] space-y-16 pb-20 animate-in fade-in duration-300 font-sans"
      itemScope
      itemType="https://schema.org/ItemList"
    >
      <meta itemProp="name" content="Saime Introverts Airbnb Experiences in Hoi An" />

      {/* 1. HERO SPREAD MATCHING FOOD & COCKTAIL PAGES */}
      <section className="relative w-full max-w-full border-b border-white/10 overflow-hidden bg-gradient-to-b from-[#111215] via-[#17141b] to-[#111215]">
        <div className="max-w-4xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-10 sm:pb-16 lg:py-16 text-center">
          <div className="space-y-5 sm:space-y-6 flex flex-col items-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/10 text-xs font-semibold text-[#e63946] tracking-wide uppercase">
              <span className="w-2 h-2 rounded-full bg-[#e63946] animate-pulse" />
              <span>{isVi ? 'Trang 04 Trải Nghiệm Airbnb' : 'Page 04 Airbnb Experiences'}</span>
              <span className="text-white/40">•</span>
              <span className="text-white/80">{t.brandTagline}</span>
            </div>

            <h1 className="font-display font-dm-sans text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15] max-w-3xl">
              <span>{isVi ? 'Trải Nghiệm Pha Chế,' : 'Hands-On Cocktail'}</span>{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e63946] to-[#ff758f]">
                {isVi ? 'Cùng Saime Tại Hội An' : 'Experiences in Hoi An'}
              </span>
            </h1>

            <p className="text-xs sm:text-sm lg:text-base text-white/70 font-normal max-w-2xl leading-relaxed">
              {isVi
                ? 'Bước ra sau quầy bar cùng đội ngũ Saime Introverts để tự tay thiết kế ly cocktail mang dấu ấn cá nhân hoặc khám phá bí mật gia vị phở Việt Nam qua những workshop ấm cúng được đặt trực tiếp trên Airbnb.'
                : 'Step behind the flavors with the Saime Introverts team. Design a bespoke cocktail tailored to your mood or uncover the spices of Vietnamese phở in an intimate, hands-on workshop—booked directly on Airbnb.'}
            </p>

            <div className="pt-1 flex items-center justify-center text-xs sm:text-sm text-white/80 border-l-2 sm:border-l-0 sm:border-t-2 border-[#e63946]/50 pl-3 sm:pl-0 sm:pt-2 italic max-w-xl">
              <p>
                {isVi
                  ? 'try something new? try saime — mang về một công thức, một câu chuyện và hương vị Hội An của riêng bạn.'
                  : 'try something new? try saime — leave with a story, a craft skill, and a taste of Hoi An made by you.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EXPERIENCES SHOWCASE + LIVE AIRBNB REVIEWS */}
      <section
        id="airbnb-experiences"
        className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-14 sm:space-y-20"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3 sm:gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#e63946] mb-1">
              {isVi ? 'Workshop & Trải Nghiệm Bản Địa' : 'Hosted on Airbnb Experiences'}
            </div>
            <h2 className="font-display font-dm-sans text-xl sm:text-3xl lg:text-4xl font-extrabold text-white">
              {isVi ? 'Chọn Trải Nghiệm Của Bạn' : 'Choose Your Experience'}
            </h2>
            <p className="text-xs sm:text-sm text-white/60 mt-1 max-w-2xl leading-relaxed">
              {isVi
                ? 'Tất cả buổi trải nghiệm đều diễn ra tại Saime Introverts — 144 Lý Thái Tổ, Hội An. Nhấn vào từng trải nghiệm để xem lịch trống và đặt chỗ trên Airbnb.'
                : 'All sessions are hosted at Saime Introverts — 144 Ly Thai To, Hoi An. Click through to view live availability and book directly on Airbnb.'}
            </p>
          </div>

          <div className="text-[11px] sm:text-xs text-white/50 shrink-0">
            {isVi ? `${EXPERIENCE_ITEMS.length} trải nghiệm` : `${EXPERIENCE_ITEMS.length} experiences`}
          </div>
        </div>

        {/* Experience Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {EXPERIENCE_ITEMS.map((exp, index) => {
            const live = liveData[exp.airbnbId];
            const title = isVi ? exp.titleVi : exp.title;
            const subtitle = isVi ? exp.subtitleVi : exp.subtitle;
            const price = isVi ? exp.priceVi : exp.price;
            const priceUnit = isVi ? exp.priceUnitVi : exp.priceUnit;
            const duration = isVi ? exp.durationVi : exp.duration;
            const languages = isVi ? exp.languagesVi : exp.languages;
            const location = isVi ? exp.locationVi : exp.location;
            const description = isVi ? exp.descriptionVi : exp.description;
            const highlights = isVi ? exp.highlightsVi : exp.highlights;
            const included = isVi ? exp.includedVi : exp.included;
            const imageAlt = isVi ? exp.imageAltVi : exp.imageAlt;
            const coverImage = live?.coverImage || exp.image;
            const rating = live?.rating || exp.rating;
            const reviewCount = live?.reviewCount ?? exp.reviewCount;
            const reviews =
              live?.reviews && live.reviews.length > 0 ? live.reviews : exp.initialReviews || [];
            const isExpanded = Boolean(expandedReviews[exp.airbnbId]);
            const visibleReviews = isExpanded ? reviews.slice(0, 10) : reviews.slice(0, 2);

            return (
              <article
                key={exp.id}
                id={`experience-card-${exp.id}`}
                itemProp="itemListElement"
                itemScope
                itemType="https://schema.org/Product"
                className="group rounded-3xl overflow-hidden bg-[#16171c] border border-white/10 hover:border-[#e63946]/60 transition-all duration-300 flex flex-col justify-between shadow-lg hover:shadow-2xl hover:shadow-black/50"
              >
                <meta itemProp="position" content={String(index + 1)} />
                <meta itemProp="url" content={exp.airbnbUrl} />

                <div>
                  {/* Image */}
                  <a
                    href={exp.airbnbUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block relative aspect-[16/10] overflow-hidden bg-black/40"
                    aria-label={`${title} — Airbnb`}
                  >
                    <img
                      src={coverImage}
                      alt={imageAlt}
                      itemProp="image"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#16171c] via-[#16171c]/20 to-transparent" />

                    {/* Top Left Index & Rating */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#111215]/85 backdrop-blur-sm border border-white/15 text-[10px] sm:text-[11px] font-bold tracking-wider text-[#e63946] uppercase">
                        {exp.number} • Airbnb
                      </span>
                      {rating && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#111215]/85 backdrop-blur-sm border border-white/15 text-[11px] font-bold text-white">
                          <Star className="w-3 h-3 fill-[#e63946] text-[#e63946]" />
                          <span>{rating}</span>
                          {reviewCount ? (
                            <span className="text-white/55 font-normal">({reviewCount})</span>
                          ) : null}
                        </span>
                      )}
                    </div>

                    {/* Bottom Price Overlay */}
                    <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
                      <div
                        itemProp="offers"
                        itemScope
                        itemType="https://schema.org/Offer"
                        className="flex items-baseline gap-1.5"
                      >
                        <meta itemProp="priceCurrency" content="VND" />
                        <meta itemProp="price" content={String(exp.priceValue)} />
                        <link itemProp="availability" href="https://schema.org/InStock" />
                        <span className="font-display font-dm-sans text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                          {price}
                        </span>
                        <span className="text-xs text-white/70 font-medium">/ {priceUnit}</span>
                      </div>
                    </div>
                  </a>

                  {/* Content */}
                  <div className="p-5 sm:p-7 space-y-5">
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#e63946]">
                        {subtitle}
                      </p>
                      <h3
                        itemProp="name"
                        className="font-display font-dm-sans text-xl sm:text-2xl font-extrabold text-white leading-snug group-hover:text-[#e63946] transition-colors"
                      >
                        <a
                          href={exp.airbnbUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline decoration-[#e63946]/60 underline-offset-4"
                        >
                          {title}
                        </a>
                      </h3>
                    </div>

                    {/* Compact Meta Row */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] sm:text-xs text-white/60 pb-4 border-b border-white/10">
                      {duration && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#e63946]" />
                          {duration}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-[#e63946]" />
                        {languages}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#e63946]" />
                        {location}
                      </span>
                    </div>

                    <p
                      itemProp="description"
                      className="text-xs sm:text-sm text-white/75 leading-relaxed"
                    >
                      {description}
                    </p>

                    {/* Highlights */}
                    <div className="space-y-2.5">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-white/50">
                        {isVi ? 'Bạn sẽ trải nghiệm gì' : 'What you will do'}
                      </h4>
                      <ul className="space-y-2">
                        {highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-xs sm:text-sm text-white/80 leading-relaxed"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#e63946] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* What's Included */}
                    <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#e63946]">
                        {isVi ? 'Đã bao gồm' : 'Included in this experience'}
                      </h4>
                      <ul className="space-y-1.5">
                        {included.map((inc) => (
                          <li key={inc} className="flex items-center gap-2 text-xs text-white/75">
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Inline Airbnb Guest Reviews */}
                    {reviews.length > 0 && (
                      <div
                        id={`reviews-${exp.airbnbId}`}
                        className="pt-4 border-t border-white/10 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <h4 className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/70">
                            <MessageSquareQuote className="w-3.5 h-3.5 text-[#e63946]" />
                            <span>{isVi ? 'Đánh giá trên Airbnb' : 'Airbnb Reviews'}</span>
                            {rating && (
                              <span className="inline-flex items-center gap-1 text-white normal-case font-semibold">
                                • <Star className="w-3 h-3 fill-[#e63946] text-[#e63946]" />
                                {rating}
                                {reviewCount ? (
                                  <span className="text-white/45 font-normal">({reviewCount})</span>
                                ) : null}
                              </span>
                            )}
                          </h4>

                          <a
                            href={exp.airbnbUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#e63946] hover:text-white transition-colors no-underline"
                          >
                            <span>{isVi ? 'Xem trên Airbnb' : 'See all'}</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </a>
                        </div>

                        <div className="space-y-2.5">
                          {visibleReviews.map((review) => (
                            <blockquote
                              key={review.id}
                              className="p-3.5 rounded-xl bg-white/[0.025] border border-white/10 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  {review.avatar ? (
                                    <img
                                      src={review.avatar}
                                      alt={review.author}
                                      referrerPolicy="no-referrer"
                                      loading="lazy"
                                      className="w-7 h-7 rounded-full object-cover border border-white/15 shrink-0 bg-white/5"
                                    />
                                  ) : (
                                    <div className="w-7 h-7 rounded-full bg-[#e63946]/20 border border-[#e63946]/30 flex items-center justify-center text-[10px] font-bold text-[#e63946] shrink-0">
                                      {review.author.charAt(0).toUpperCase()}
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-white truncate">
                                      {review.author}
                                      {review.location ? (
                                        <span className="text-[11px] font-normal text-white/45">
                                          {' '}• {review.location}
                                        </span>
                                      ) : null}
                                    </div>
                                    {review.date && (
                                      <div className="text-[10px] text-white/40">{review.date}</div>
                                    )}
                                  </div>
                                </div>

                                <div
                                  className="flex items-center gap-0.5 shrink-0"
                                  aria-label={`${review.rating} out of 5 stars`}
                                >
                                  {Array.from({
                                    length: Math.min(5, Math.max(1, Math.round(review.rating))),
                                  }).map((_, i) => (
                                    <Star
                                      key={i}
                                      className="w-3 h-3 fill-[#e63946] text-[#e63946]"
                                    />
                                  ))}
                                </div>
                              </div>

                              <p
                                className={`text-xs text-white/75 leading-relaxed whitespace-pre-line ${
                                  isExpanded ? '' : 'line-clamp-3'
                                }`}
                              >
                                “{review.text}”
                              </p>
                            </blockquote>
                          ))}
                        </div>

                        {reviews.length > 2 && (
                          <button
                            type="button"
                            onClick={() => toggleReviews(exp.airbnbId)}
                            className="w-full py-2 px-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[11px] font-semibold text-white/80 hover:text-white transition-colors cursor-pointer"
                          >
                            {isExpanded
                              ? isVi
                                ? 'Thu gọn đánh giá'
                                : 'Show fewer reviews'
                              : isVi
                                ? `Xem thêm ${Math.min(reviews.length, 10) - 2} đánh giá (${Math.min(reviews.length, 10)} mới nhất)`
                                : `Show all ${Math.min(reviews.length, 10)} latest reviews`}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="px-5 sm:px-7 pb-6 pt-3 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="text-xs text-white/55">
                    <span className="font-bold text-white">{price}</span> / {priceUnit}
                    {exp.host && (
                      <span className="block text-[11px] text-white/45">
                        {isVi ? `Người hướng dẫn: ${exp.host}` : `Hosted by ${exp.host}`}
                      </span>
                    )}
                  </div>

                  <a
                    href={exp.airbnbUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    id={`book-airbnb-${exp.airbnbId}`}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#e63946] hover:bg-[#d62839] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-[#e63946]/20 active:scale-95 no-underline whitespace-nowrap"
                  >
                    <span>{isVi ? 'Đặt trên Airbnb' : 'Book on Airbnb'}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* 3. PRIVATE GROUP / MENU EXPLORATION CALLOUT */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-white/[0.04] to-white/[0.01] border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#e63946]">
              {isVi ? 'Nhóm riêng hoặc kết hợp bữa tối?' : 'Private group or dinner pairing?'}
            </span>
            <h3 className="font-display font-dm-sans text-lg sm:text-2xl font-bold text-white">
              {isVi
                ? 'Biến buổi workshop thành một buổi tối trọn vẹn tại Saime'
                : 'Turn your workshop into a full evening at Saime'}
            </h3>
            <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
              {isVi
                ? 'Bạn có thể đặt chỗ trực tiếp trên Airbnb, hoặc nhắn tin cho chúng tôi qua Zalo để sắp xếp lịch cho nhóm riêng và kết hợp cùng thực đơn fusion.'
                : 'Book directly through Airbnb above, or message us on WhatsApp for private group sessions and dinner reservations before or after your class.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-full bg-white hover:bg-[#e63946] text-black hover:text-white font-bold text-xs uppercase tracking-wider transition-all no-underline"
            >
              {isVi ? 'Nhắn Zalo' : 'WhatsApp Us'}
            </a>
            <button
              type="button"
              onClick={onSwitchToCocktailPage}
              className="px-5 py-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              {isVi ? 'Xem Cocktail' : 'Explore Cocktails'}
            </button>
            <button
              type="button"
              onClick={onSwitchToFoodPage}
              className="px-5 py-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              {isVi ? 'Xem Thực Đơn' : 'Explore Food'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
