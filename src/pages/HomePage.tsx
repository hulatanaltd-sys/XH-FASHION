import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Banknote,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { BRAND_ASSETS } from '../lib/constants';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { CategoryRowSkeleton, ProductCardSkeleton } from '../components/Skeletons';
import { OrderTrackBox } from '../components/OrderTrackBox';

export const HomePage: React.FC = () => {
  const { products, categories, settings, catalogLoading, catalogError, refreshCatalog, language } =
    useStore();

  const heroImg = settings.heroBannerUrl || BRAND_ASSETS.heroBanner;
  const promoImg = settings.promoBannerUrl || BRAND_ASSETS.promoBanner;
  const heroHeadline = language === 'bn' ? settings.heroHeadlineBn : settings.heroHeadline;
  const heroSubheadline =
    language === 'bn' ? settings.heroSubheadlineBn : settings.heroSubheadline;
  const promoTitle = language === 'bn' ? settings.promoTitleBn : settings.promoTitle;
  const promoSubtitle = language === 'bn' ? settings.promoSubtitleBn : settings.promoSubtitle;
  const vis = settings.theme?.sectionVisibility || {
    hero: true,
    trustStrip: true,
    categories: true,
    newArrivals: true,
    promoBanner: true,
    featured: true,
    sale: true,
    craftStory: true,
  };

  const newArrivals = products.filter((p) => p.newArrival).slice(0, 4);
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const saleItems = products
    .filter((p) => p.onSale || (p.oldPrice && p.oldPrice > p.price))
    .slice(0, 4);

  const displayNewArrivals = newArrivals.length > 0 ? newArrivals : products.slice(0, 4);
  const displayFeatured = featured.length > 0 ? featured : [];
  const displaySale = saleItems;

  const trustItems = [
    { icon: Banknote, title: t(language, 'codTitle'), sub: t(language, 'codSub') },
    { icon: Truck, title: t(language, 'fastTitle'), sub: t(language, 'fastSub') },
    { icon: ShieldCheck, title: t(language, 'fabricTitle'), sub: t(language, 'fabricSub') },
    { icon: RefreshCw, title: t(language, 'exchangeTitle'), sub: t(language, 'exchangeSub') },
  ];

  return (
    <div className="space-y-14 sm:space-y-20">
      {/* Hero Banner */}
      {vis.hero && (
      <section className="relative">
        <div className="relative w-full min-h-[460px] sm:min-h-[540px] lg:min-h-[600px] overflow-hidden flex items-center" style={{ backgroundColor: 'var(--color-rose-soft)' }}>
          <SafeImage
            src={heroImg}
            alt="XH Fashion Collection"
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover object-right sm:object-[75%_center]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, var(--color-rose-blush) 0%, rgba(255,255,255,0.68) 48%, rgba(255,255,255,0) 100%)',
            }}
          />

          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: 'var(--color-rose-deep)' }}>
                XH Fashion Bangladesh
              </p>
              <h1
                className="mt-3 font-display font-bold text-[#1F1A1D] leading-[1.06] tracking-tight"
                style={{ fontSize: 'clamp(2.4rem, 5vw, 4.1rem)', textWrap: 'balance' }}
              >
                {heroHeadline}
              </h1>
              <p className="mt-5 text-[15px] sm:text-base text-[#4A4045] leading-relaxed max-w-md">
                {heroSubheadline}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/shop"
                  className="btn-pink btn-cta-hero h-12 px-7 rounded-full text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <span>{t(language, 'shopNow')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/shop?filter=new"
                  className="h-12 px-6 rounded-full bg-white/90 hover:bg-white border border-[#E7DCE1] text-sm font-semibold text-[#1F1A1D] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>{t(language, 'newArrivals')}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Floating 4-item trust strip matching reference architecture */}
        {vis.trustStrip && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 sm:-mt-10 relative z-20">
          <div className="bg-white rounded-3xl border border-[#EFE9EC] shadow-[0_18px_40px_-24px_rgba(31,26,29,0.16)] p-5 sm:p-6 grid grid-cols-2 lg:grid-cols-4 gap-5">
            {trustItems.map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--color-rose-blush)', color: 'var(--color-rose-deep)' }}>
                  <item.icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#1F1A1D] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6E6067] leading-snug">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        )}
      </section>
      )}

      {/* Error banner if Firestore could not be reached */}
      {catalogError && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-rose-900">{t(language, 'loadingError')}</p>
              <p className="mt-1 text-xs text-rose-700">{catalogError}</p>
            </div>
            <button
              type="button"
              onClick={refreshCatalog}
              className="px-5 py-2 rounded-full bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t(language, 'retry')}
            </button>
          </div>
        </section>
      )}

      {/* Quick Order Tracking Search Bar */}
      <section id="order-check" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <OrderTrackBox compact />
      </section>

      {/* Shop by Category (circular grid inspired by reference) */}
      {vis.categories && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 mb-8">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1F1A1D]">
            {t(language, 'shopByCategory')}
          </h2>
          <Link
            to="/shop"
            className="text-sm font-semibold text-[#DB2777] hover:text-[#9D174D] inline-flex items-center gap-1 whitespace-nowrap"
          >
            {t(language, 'viewAll')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {catalogLoading ? (
          <CategoryRowSkeleton />
        ) : categories.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-[#DFD2D8] p-10 text-center">
            <p className="text-sm font-semibold text-[#1F1A1D]">
              {t(language, 'noCategoriesTitle')}
            </p>
            <p className="mt-1 text-xs text-[#7B6D74]">{t(language, 'noCategoriesSub')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-x-4 gap-y-7">
            {categories.map((cat) => {
              const displayName = language === 'bn' && cat.nameBn ? cat.nameBn : cat.name;
              return (
                <Link
                  key={cat.id}
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="group flex flex-col items-center text-center"
                >
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 bg-gradient-to-br from-[#FCE7F3] to-[#F5F0F3] group-hover:from-[#EC4899] group-hover:to-[#F9A8D4] transition-all duration-300">
                    <div className="w-full h-full rounded-full overflow-hidden bg-white">
                      <SafeImage
                        src={cat.imageUrl}
                        alt={displayName}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  </div>
                  <h3 className="mt-3 text-xs sm:text-sm font-semibold text-[#1F1A1D] group-hover:text-[#DB2777] transition-colors line-clamp-1">
                    {displayName}
                  </h3>
                  <span className="mt-0.5 text-[11px] text-[#8A7B82] group-hover:text-[#DB2777]">
                    {t(language, 'explore')}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
      )}

      {/* New Arrivals */}
      {vis.newArrivals && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1F1A1D]">
              {t(language, 'newArrivals')}
            </h2>
          </div>
          <Link
            to="/shop?filter=new"
            className="h-9 px-4 rounded-full border border-[#E5DCE0] bg-white hover:border-[#EC4899] hover:text-[#DB2777] text-xs font-semibold text-[#3B3136] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            {t(language, 'viewAll')} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {catalogLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : displayNewArrivals.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EFE9EC] p-12 text-center">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#FDF2F8] text-[#EC4899] flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#1F1A1D]">{t(language, 'noProductsTitle')}</h3>
            <p className="mt-2 text-sm text-[#6E6067] max-w-md mx-auto">
              {t(language, 'noProductsSub')}
            </p>
            <Link
              to="/admin"
              className="mt-6 btn-pink h-11 px-6 rounded-full text-sm font-semibold inline-flex items-center gap-2"
            >
              {t(language, 'goToAdmin')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {displayNewArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
      )}

      {/* Promotional Editorial Banner */}
      {vis.promoBanner && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-[#FDF2F8] border border-[#F3E1EA] min-h-[260px] sm:min-h-[300px] flex items-center">
          <SafeImage
            src={promoImg}
            alt={promoTitle}
            className="absolute inset-0 w-full h-full object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2D1A23]/80 via-[#2D1A23]/55 to-transparent" />
          <div className="relative z-10 p-8 sm:p-12 max-w-xl text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F9A8D4]">
              XH Fashion
            </p>
            <h2
              className="mt-2 font-display text-3xl sm:text-4xl font-bold leading-tight"
              style={{ textWrap: 'balance' }}
            >
              {promoTitle}
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] text-white/90 leading-relaxed max-w-md">
              {promoSubtitle}
            </p>
            <Link
              to="/shop?filter=sale"
              className="mt-6 btn-pink h-11 px-6 rounded-full text-sm font-semibold inline-flex items-center gap-2"
            >
              <span>{t(language, 'exploreCollection')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
      )}

      {/* Featured Collection */}
      {vis.featured && displayFeatured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-7">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1F1A1D]">
              {t(language, 'featuredProducts')}
            </h2>
            <Link
              to="/shop?filter=featured"
              className="h-9 px-4 rounded-full border border-[#E5DCE0] bg-white hover:border-[#EC4899] hover:text-[#DB2777] text-xs font-semibold text-[#3B3136] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {t(language, 'viewAll')} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {displayFeatured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Sale Items */}
      {vis.sale && displaySale.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-7">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1F1A1D]">
              {t(language, 'saleItems')}
            </h2>
            <Link
              to="/shop?filter=sale"
              className="h-9 px-4 rounded-full border border-[#E5DCE0] bg-white hover:border-[#EC4899] hover:text-[#DB2777] text-xs font-semibold text-[#3B3136] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {t(language, 'viewAll')} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {displaySale.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Editorial Craft & Story Split */}
      {vis.craftStory && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-[#EFE9EC] overflow-hidden grid grid-cols-1 lg:grid-cols-2 items-stretch">
          <div className="aspect-[4/3] lg:aspect-auto relative bg-[#F8F3F5]">
            <SafeImage
              src={BRAND_ASSETS.editorialCraft}
              alt="XH Fashion fabric details"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-8 sm:p-12 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DB2777]">
              {t(language, 'aboutBrand')}
            </p>
            <h2
              className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[#1F1A1D] leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Crafted for comfort in every season
            </h2>
            <p className="mt-4 text-sm sm:text-[15px] text-[#5E5258] leading-relaxed">
              {t(language, 'aboutText')}
            </p>
            <div className="mt-7">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#DB2777] hover:text-[#9D174D] transition-colors"
              >
                {t(language, 'shopNow')} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      )}
    </div>
  );
};
