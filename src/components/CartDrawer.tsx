import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { formatTaka } from '../lib/format';
import { SafeImage } from './SafeImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    language,
  } = useStore();
  const navigate = useNavigate();

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-[85]" role="dialog" aria-modal="true" aria-label={t(language, 'yourBag')}>
      <div
        className="absolute inset-0 bg-[#1F1A1D]/45 backdrop-blur-[2px]"
        onClick={() => setCartOpen(false)}
      />

      <aside className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl flex flex-col">
        <div className="px-6 h-16 border-b border-[#EFE9EC] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#EC4899]" />
            <h2 className="font-sans text-base font-bold text-[#1F1A1D]">
              {t(language, 'yourBag')}{' '}
              <span className="text-[#8A7B82] font-medium tabular-nums">({cartCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="p-2 rounded-full text-[#5E5258] hover:bg-[#FDF2F8] transition-colors cursor-pointer"
            aria-label={t(language, 'close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#FDF2F8] flex items-center justify-center text-[#EC4899] mb-4">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="text-base font-semibold text-[#1F1A1D]">{t(language, 'emptyBag')}</p>
              <p className="mt-1.5 text-sm text-[#7B6D74] max-w-xs">
                {t(language, 'emptyBagSub')}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/shop');
                }}
                className="mt-6 btn-pink px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
              >
                {t(language, 'shopNow')}
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 pb-4 border-b border-[#F2ECEF] last:border-b-0"
              >
                <Link
                  to={`/product/${item.productId}`}
                  onClick={() => setCartOpen(false)}
                  className="w-20 h-24 rounded-xl overflow-hidden bg-[#F7F3F5] shrink-0"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${item.productId}`}
                      onClick={() => setCartOpen(false)}
                      className="text-sm font-semibold text-[#1F1A1D] hover:text-[#DB2777] line-clamp-2 leading-snug"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      className="p-1 text-[#9E8F96] hover:text-rose-600 transition-colors cursor-pointer shrink-0"
                      aria-label={t(language, 'remove')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {(item.size || item.color) && (
                    <p className="mt-1 text-xs text-[#7B6D74]">
                      {[item.size, item.color].filter(Boolean).join(' · ')}
                    </p>
                  )}

                  <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-full border border-[#E7E0E4] bg-[#FAFAFA]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-[#3B3136] hover:text-[#DB2777] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-[#3B3136] hover:text-[#DB2777] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-sm font-bold text-[#1F1A1D] tabular-nums">
                      {formatTaka(item.price * item.quantity, language)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-[#EFE9EC] bg-[#FAFAFA] space-y-4">
            <div className="flex items-center justify-between text-base">
              <span className="font-medium text-[#5E5258]">{t(language, 'subtotal')}</span>
              <span className="text-lg font-bold text-[#1F1A1D] tabular-nums">
                {formatTaka(cartSubtotal, language)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/cart');
                }}
                className="h-12 rounded-full border border-[#DFD6DB] bg-white text-sm font-semibold text-[#1F1A1D] hover:border-[#EC4899] hover:text-[#DB2777] transition-colors cursor-pointer"
              >
                {t(language, 'viewCart')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/checkout');
                }}
                className="btn-pink h-12 rounded-full text-sm font-semibold cursor-pointer"
              >
                {t(language, 'proceedCheckout')}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
