import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { computeDiscountPercent, formatTaka } from '../lib/format';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, toggleWishlist, isWishlisted, showToast, language } = useStore();
  const wishlisted = isWishlisted(product.id);
  const discount =
    product.discountPercent && product.discountPercent > 0
      ? product.discountPercent
      : computeDiscountPercent(product.price, product.oldPrice);
  const isOutOfStock = product.stock <= 0;

  const badgeLabel = isOutOfStock
    ? t(language, 'outOfStock')
    : discount > 0
    ? `-${discount}%`
    : product.newArrival
    ? t(language, 'newTag')
    : product.onSale
    ? t(language, 'saleTag')
    : '';

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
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
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
    showToast(
      wishlisted ? t(language, 'removedWishlist') : t(language, 'addedWishlist'),
      'info'
    );
  };

  return (
    <article className="group bg-white rounded-2xl border border-[#EFE9EC] overflow-hidden flex flex-col card-lift">
      <Link
        to={`/product/${product.id}`}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-[#F8F3F5]"
      >
        <SafeImage
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />

        {badgeLabel && (
          <span
            className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide ${
              isOutOfStock
                ? 'bg-[#1F1A1D]/85 text-white'
                : discount > 0 || product.onSale
                ? 'animate-badge-float shadow-sm'
                : 'bg-white/95 text-[#1F1A1D]'
            }`}
            style={
              !isOutOfStock && (discount > 0 || product.onSale)
                ? { backgroundColor: 'var(--color-rose-deep)', color: 'var(--btn-text)' }
                : undefined
            }
          >
            {badgeLabel}
          </span>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1">
        {product.category && (
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#8A7B82] truncate">
            {product.category}
          </p>
        )}

        <Link
          to={`/product/${product.id}`}
          className="mt-1 text-[15px] font-semibold text-[#1F1A1D] group-hover:text-[var(--color-rose-deep)] transition-colors line-clamp-2 leading-snug min-h-[2.5rem]"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-baseline gap-2 tabular-nums">
          <span className="text-[16px] font-bold text-[#1F1A1D]">
            {formatTaka(product.price, language)}
          </span>
          {product.oldPrice && product.oldPrice > product.price && (
            <span className="text-xs text-[#9E8F96] line-through">
              {formatTaka(product.oldPrice, language)}
            </span>
          )}
        </div>

        <div className="mt-auto pt-3.5 flex items-center gap-2">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            className="btn-pink flex-1 h-10 px-3 rounded-full text-xs sm:text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span>{isOutOfStock ? t(language, 'outOfStock') : t(language, 'addToCart')}</span>
          </button>

          <button
            type="button"
            onClick={handleWishlist}
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
              wishlisted
                ? 'border-[var(--color-rose-brand)] bg-[var(--color-rose-blush)] text-[var(--color-rose-deep)]'
                : 'border-[#E7E0E4] bg-white text-[#5E5258] hover:border-[var(--color-rose-brand)] hover:text-[var(--color-rose-deep)]'
            }`}
            aria-label={t(language, 'wishlist')}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    </article>
  );
};
