import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { computeDiscountPercent, formatTaka } from '../lib/format';
import { t } from '../i18n/translations';
import { SafeImage } from './SafeImage';

export const SpotlightPopup: React.FC = () => {
  const { products, settings, addToCart, showToast, language, spotlightTrigger } = useStore();
  const cfg = settings.spotlight;

  const spotlightProducts = useMemo(() => {
    if (!cfg || !Array.isArray(cfg.productIds)) return [];
    return cfg.productIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [cfg, products]);

  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const shownCountRef = useRef(0);
  const nextTimerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (nextTimerRef.current != null) {
      window.clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }
  };

  // Manual preview trigger from Control Panel
  useEffect(() => {
    if (spotlightTrigger === 0) return;
    if (spotlightProducts.length === 0) return;
    setActiveIdx(0);
    setOpen(true);
  }, [spotlightTrigger, spotlightProducts.length]);

  // Automatic timed popup scheduler controlled by Admin
  useEffect(() => {
    clearTimer();
    if (!cfg?.enabled || spotlightProducts.length === 0) {
      setOpen(false);
      return;
    }

    const delayMs = Math.max(3, Number(cfg.initialDelaySec) || 8) * 1000;
    const intervalMs = Math.max(10, Number(cfg.repeatIntervalSec) || 45) * 1000;
    const maxShows = Number(cfg.maxShowsPerSession) || 0;

    const scheduleShow = (waitMs: number) => {
      clearTimer();
      nextTimerRef.current = window.setTimeout(() => {
        if (maxShows > 0 && shownCountRef.current >= maxShows) return;
        shownCountRef.current += 1;
        setActiveIdx((shownCountRef.current - 1) % spotlightProducts.length);
        setOpen(true);
        if (maxShows === 0 || shownCountRef.current < maxShows) {
          scheduleShow(intervalMs);
        }
      }, waitMs);
    };

    scheduleShow(delayMs);

    return () => clearTimer();
  }, [
    cfg?.enabled,
    cfg?.initialDelaySec,
    cfg?.repeatIntervalSec,
    cfg?.maxShowsPerSession,
    spotlightProducts.length,
  ]);

  if (!open || spotlightProducts.length === 0) return null;

  const product = spotlightProducts[activeIdx % spotlightProducts.length];
  if (!product) return null;

  const discount =
    product.discountPercent && product.discountPercent > 0
      ? product.discountPercent
      : computeDiscountPercent(product.price, product.oldPrice);

  const handleQuickBuy = () => {
    if (product.stock <= 0) return;
    addToCart({
      productId: product.id,
      name: product.name,
      image: product.images[0] || '',
      price: product.price,
      oldPrice: product.oldPrice,
      size: product.sizes[0] || '',
      color: product.colors[0]?.name || '',
      quantity: 1,
      stock: product.stock,
    });
    showToast(`${product.name} — ${t(language, 'addedToCart')}`);
    setOpen(false);
  };

  if (cfg.position === 'center') {
    return (
      <div
        className="fixed inset-0 z-[75] bg-[#1F1A1D]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        onClick={() => setOpen(false)}
      >
        <div
          className="relative bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-[#EFE9EC] animate-fade-up"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#1F1A1D] shadow flex items-center justify-center cursor-pointer"
            aria-label="Close spotlight"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative aspect-[4/3] bg-[#F8F3F5]">
            <SafeImage src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
            <span
              className="absolute top-3 left-3 px-3 py-1 rounded-full text-white text-xs font-bold inline-flex items-center gap-1"
              style={{ backgroundColor: 'var(--color-rose-deep)' }}
            >
              <Flame className="w-3.5 h-3.5" />
              {cfg.badgeText || 'Hot Pick'}
            </span>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A7B82]">
                {product.category}
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-[#1F1A1D] leading-snug">
                {product.name}
              </h3>
              <div className="mt-2 flex items-baseline gap-2.5 tabular-nums">
                <span className="text-xl font-bold" style={{ color: 'var(--color-rose-deep)' }}>
                  {formatTaka(product.price, language)}
                </span>
                {product.oldPrice && product.oldPrice > product.price && (
                  <span className="text-sm text-[#9E8F96] line-through">
                    {formatTaka(product.oldPrice, language)}
                  </span>
                )}
                {discount > 0 && (
                  <span className="text-xs font-bold text-emerald-700">-{discount}%</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                to={`/product/${product.id}`}
                onClick={() => setOpen(false)}
                className="h-11 rounded-full border border-[#DFD6DB] text-sm font-semibold text-[#1F1A1D] hover:border-[var(--color-rose-brand)] flex items-center justify-center"
              >
                View Item
              </Link>
              <button
                type="button"
                onClick={handleQuickBuy}
                className="btn-pink h-11 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                {cfg.ctaText || 'Shop Now'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const posClass =
    cfg.position === 'bottom-right'
      ? 'bottom-5 right-5'
      : 'bottom-5 left-5';

  return (
    <div
      className={`fixed ${posClass} z-[70] w-[calc(100vw-2.5rem)] max-w-[330px] bg-white rounded-2xl border border-[#EFE9EC] shadow-[0_20px_50px_-15px_rgba(31,26,29,0.28)] overflow-hidden animate-fade-up`}
      role="dialog"
      aria-label="Featured Spotlight Product"
    >
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full bg-[#F5F2F4] hover:bg-[#FCE7F3] text-[#4A4045] flex items-center justify-center cursor-pointer"
        aria-label="Dismiss popup"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      <div className="p-3.5 flex gap-3.5 items-center">
        <Link
          to={`/product/${product.id}`}
          onClick={() => setOpen(false)}
          className="w-20 h-24 rounded-xl overflow-hidden bg-[#F8F3F5] shrink-0"
        >
          <SafeImage src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
        </Link>

        <div className="flex-1 min-w-0 pr-5">
          <span
            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-white"
            style={{ backgroundColor: 'var(--color-rose-deep)' }}
          >
            <Flame className="w-3 h-3" />
            {cfg.badgeText || 'Hot Pick'}
          </span>

          <Link
            to={`/product/${product.id}`}
            onClick={() => setOpen(false)}
            className="mt-1.5 block text-sm font-bold text-[#1F1A1D] line-clamp-2 leading-snug hover:text-[var(--color-rose-deep)]"
          >
            {product.name}
          </Link>

          <div className="mt-1 flex items-baseline gap-2 tabular-nums">
            <span className="text-sm font-bold" style={{ color: 'var(--color-rose-deep)' }}>
              {formatTaka(product.price, language)}
            </span>
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="text-[11px] text-[#9E8F96] line-through">
                {formatTaka(product.oldPrice, language)}
              </span>
            )}
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={handleQuickBuy}
              className="btn-pink h-8 px-3.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <ShoppingBag className="w-3 h-3" />
              {cfg.ctaText || 'Shop Now'}
            </button>
            <Link
              to={`/product/${product.id}`}
              onClick={() => setOpen(false)}
              className="text-[11px] font-semibold text-[#6E6067] hover:text-[var(--color-rose-deep)]"
            >
              Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
