import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { computeDiscountPercent, formatTaka } from '../lib/format';
import { SafeImage } from '../components/SafeImage';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailSkeleton } from '../components/Skeletons';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    products,
    catalogLoading,
    addToCart,
    toggleWishlist,
    isWishlisted,
    showToast,
    language,
    settings,
  } = useStore();

  const product = useMemo(() => products.find((p) => p.id === id), [products, id]);

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveImage(0);
    setQuantity(1);
    setSelectedSize(product?.sizes?.[0] || '');
    setSelectedColor(product?.colors?.[0]?.name || '');
  }, [product?.id]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCat = products.filter(
      (p) => p.id !== product.id && p.category.toLowerCase() === product.category.toLowerCase()
    );
    const others = products.filter(
      (p) => p.id !== product.id && p.category.toLowerCase() !== product.category.toLowerCase()
    );
    return [...sameCat, ...others].slice(0, 4);
  }, [products, product]);

  if (catalogLoading) return <ProductDetailSkeleton />;

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-bold text-[#1F1A1D]">Product not found</h1>
        <p className="mt-3 text-sm text-[#6E6067]">
          This item may have been removed or is no longer available.
        </p>
        <Link
          to="/shop"
          className="mt-6 btn-pink h-11 px-6 rounded-full text-sm font-semibold inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          {t(language, 'backToShop')}
        </Link>
      </div>
    );
  }

  const images = product.images.length > 0 ? product.images : [''];
  const discount =
    product.discountPercent && product.discountPercent > 0
      ? product.discountPercent
      : computeDiscountPercent(product.price, product.oldPrice);
  const isOutOfStock = product.stock <= 0;
  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = (goToCheckout = false) => {
    if (isOutOfStock) return;
    if (product.sizes.length > 0 && !selectedSize) {
      showToast(t(language, 'selectSize'), 'error');
      return;
    }
    if (product.colors.length > 0 && !selectedColor) {
      showToast(t(language, 'selectColor'), 'error');
      return;
    }

    addToCart(
      {
        productId: product.id,
        name: product.name,
        image: product.images[0] || '',
        price: product.price,
        oldPrice: product.oldPrice,
        size: selectedSize,
        color: selectedColor,
        quantity,
        stock: product.stock,
      },
      !goToCheckout
    );

    if (goToCheckout) {
      navigate('/checkout');
    } else {
      showToast(`${product.name} — ${t(language, 'addedToCart')}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-xs text-[#7B6D74]">
        <Link to="/" className="hover:text-[#DB2777]">
          {t(language, 'home')}
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#DB2777]">
          {t(language, 'shop')}
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              to={`/shop?category=${encodeURIComponent(product.category)}`}
              className="hover:text-[#DB2777]"
            >
              {product.category}
            </Link>
          </>
        )}
      </nav>

      {/* Main 2-column gallery + purchase module */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-start">
        {/* Gallery */}
        <div className="space-y-4 lg:sticky lg:top-28">
          <div className="relative aspect-[4/5] w-full rounded-3xl overflow-hidden bg-[#F8F3F5] border border-[#EFE9EC]">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="w-full h-full block cursor-zoom-in"
              aria-label="Zoom product image"
            >
              <SafeImage
                src={images[activeImage]}
                alt={product.name}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </button>

            {discount > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#DB2777] text-white text-xs font-bold">
                -{discount}% {t(language, 'off')}
              </span>
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImage((prev) => (prev - 1 + images.length) % images.length)
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#1F1A1D] shadow-md flex items-center justify-center cursor-pointer"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveImage((prev) => (prev + 1) % images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#1F1A1D] shadow-md flex items-center justify-center cursor-pointer"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {images.map((img, idx) => (
                <button
                  key={`${img}_${idx}`}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`w-20 h-24 rounded-2xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    idx === activeImage
                      ? 'border-[#EC4899] ring-2 ring-[#FCE7F3]'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase details */}
        <div className="bg-white rounded-3xl border border-[#EFE9EC] p-6 sm:p-8 space-y-6">
          <div>
            {product.category && (
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#DB2777]">
                {product.category}
              </p>
            )}
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#1F1A1D] leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3 tabular-nums">
              <span className="text-3xl font-bold text-[#1F1A1D]">
                {formatTaka(product.price, language)}
              </span>
              {product.oldPrice && product.oldPrice > product.price && (
                <>
                  <span className="text-lg text-[#9E8F96] line-through">
                    {formatTaka(product.oldPrice, language)}
                  </span>
                  {discount > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FDF2F8] text-[#BE185D] text-xs font-bold">
                      {discount}% {t(language, 'off')}
                    </span>
                  )}
                </>
              )}
            </div>

            <p className="mt-2.5 text-xs font-medium">
              {isOutOfStock ? (
                <span className="text-rose-600">{t(language, 'outOfStock')}</span>
              ) : (
                <span className="text-emerald-700">
                  {t(language, 'inStock')}
                  {product.stock <= 10 ? ` · ${product.stock} ${t(language, 'leftInStock')}` : ''}
                </span>
              )}
            </p>
          </div>

          {product.description && (
            <div className="pt-5 border-t border-[#F2ECEF]">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#6E6067]">
                {t(language, 'description')}
              </h2>
              <p className="mt-2.5 text-sm sm:text-[15px] text-[#4A4045] leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}

          {/* Size selector */}
          {product.sizes.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-sm font-semibold text-[#1F1A1D]">
                  {t(language, 'size')}:{' '}
                  <span className="font-medium text-[#DB2777]">{selectedSize}</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[52px] h-11 px-4 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                      selectedSize === size
                        ? 'bg-[#1F1A1D] text-white border-[#1F1A1D]'
                        : 'bg-white text-[#3B3136] border-[#DFD6DB] hover:border-[#EC4899]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color selector */}
          {product.colors.length > 0 && (
            <div>
              <span className="block text-sm font-semibold text-[#1F1A1D] mb-2.5">
                {t(language, 'color')}:{' '}
                <span className="font-medium text-[#DB2777]">{selectedColor}</span>
              </span>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((color) => {
                  const active = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color.name)}
                      className={`h-10 pl-2.5 pr-4 rounded-full border text-sm font-medium inline-flex items-center gap-2 transition-all cursor-pointer ${
                        active
                          ? 'border-[#EC4899] bg-[#FDF2F8] text-[#9D174D] font-semibold'
                          : 'border-[#DFD6DB] bg-white text-[#3B3136] hover:border-[#EC4899]'
                      }`}
                    >
                      {color.hex && (
                        <span
                          className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: color.hex }}
                        />
                      )}
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Actions */}
          <div className="pt-2 space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold text-[#1F1A1D]">{t(language, 'quantity')}</span>
              <div className="inline-flex items-center rounded-full border border-[#DFD6DB] bg-[#FAFAFA]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-[#3B3136] hover:text-[#DB2777] cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-9 text-center text-sm font-bold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock > 0 ? product.stock : 99, q + 1))
                  }
                  className="w-10 h-10 flex items-center justify-center text-[#3B3136] hover:text-[#DB2777] cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => handleAddToCart(false)}
                className="btn-pink flex-1 h-13 px-6 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{isOutOfStock ? t(language, 'outOfStock') : t(language, 'addToCart')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  toggleWishlist(product.id);
                  showToast(
                    wishlisted ? t(language, 'removedWishlist') : t(language, 'addedWishlist'),
                    'info'
                  );
                }}
                className={`w-13 h-13 rounded-full border flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                  wishlisted
                    ? 'border-[#F472B6] bg-[#FDF2F8] text-[#DB2777]'
                    : 'border-[#DFD6DB] bg-white text-[#4A4045] hover:border-[#EC4899] hover:text-[#DB2777]'
                }`}
                aria-label={t(language, 'wishlist')}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => handleAddToCart(true)}
              className="btn-buy-now w-full h-12 rounded-full bg-[#1F1A1D] hover:bg-[#332B30] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer shadow-md"
            >
              <span>{t(language, 'buyNow')}</span>
            </button>
          </div>

          {/* Delivery summary info */}
          <div className="pt-5 border-t border-[#F2ECEF] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#5E5258]">
            <div className="flex items-start gap-2.5 bg-[#FAFAFA] rounded-2xl p-3.5">
              <Truck className="w-4 h-4 text-[#EC4899] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#1F1A1D]">{t(language, 'fastTitle')}</p>
                <p className="mt-0.5 tabular-nums">
                  {t(language, 'insideDhaka')}: {formatTaka(settings.deliveryChargeInsideDhaka, language)} ·{' '}
                  {t(language, 'outsideDhaka')}: {formatTaka(settings.deliveryChargeOutsideDhaka, language)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 bg-[#FAFAFA] rounded-2xl p-3.5">
              <ShieldCheck className="w-4 h-4 text-[#EC4899] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#1F1A1D]">{t(language, 'codTitle')}</p>
                <p className="mt-0.5">{t(language, 'dbblOption')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* You May Also Like */}
      {relatedProducts.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1F1A1D] mb-7">
            {t(language, 'relatedProducts')}
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Zoom */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[95] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            aria-label={t(language, 'close')}
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={images[activeImage]}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="max-h-[88vh] max-w-[92vw] object-contain rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
