import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { formatTaka } from '../lib/format';
import { SafeImage } from '../components/SafeImage';

export const CartPage: React.FC = () => {
  const { cart, cartSubtotal, updateCartQty, removeFromCart, settings, language } = useStore();
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1F1A1D]">
        {t(language, 'yourBag')}
      </h1>

      {cart.length === 0 ? (
        <div className="mt-10 bg-white rounded-3xl border border-[#EFE9EC] p-14 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#FDF2F8] text-[#EC4899] flex items-center justify-center mb-4">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="font-sans text-xl font-bold text-[#1F1A1D]">
            {t(language, 'emptyBag')}
          </h2>
          <p className="mt-2 text-sm text-[#7B6D74]">{t(language, 'emptyBagSub')}</p>
          <Link
            to="/shop"
            className="mt-6 btn-pink h-12 px-7 rounded-full text-sm font-semibold inline-flex items-center gap-2"
          >
            {t(language, 'continueShopping')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">
          <div className="bg-white rounded-3xl border border-[#EFE9EC] divide-y divide-[#F2ECEF]">
            {cart.map((item) => (
              <div key={item.key} className="p-4 sm:p-6 flex gap-4 sm:gap-6">
                <Link
                  to={`/product/${item.productId}`}
                  className="w-24 h-30 sm:w-28 sm:h-36 rounded-2xl overflow-hidden bg-[#F8F3F5] shrink-0"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      to={`/product/${item.productId}`}
                      className="text-base font-semibold text-[#1F1A1D] hover:text-[#DB2777] line-clamp-2"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      className="p-2 rounded-full text-[#8A7B82] hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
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

                  <p className="mt-2 text-sm font-medium text-[#5E5258] tabular-nums">
                    {formatTaka(item.price, language)}
                  </p>

                  <div className="mt-auto pt-4 flex items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-full border border-[#E7E0E4] bg-[#FAFAFA]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity - 1)}
                        className="w-9 h-9 flex items-center justify-center hover:text-[#DB2777] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity + 1)}
                        className="w-9 h-9 flex items-center justify-center hover:text-[#DB2777] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-base font-bold text-[#1F1A1D] tabular-nums">
                      {formatTaka(item.price * item.quantity, language)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-3xl border border-[#EFE9EC] p-6 sm:p-7 space-y-5 lg:sticky lg:top-28">
            <h2 className="font-sans text-lg font-bold text-[#1F1A1D]">
              {t(language, 'orderSummary')}
            </h2>
            <div className="space-y-3 text-sm border-b border-[#F2ECEF] pb-4 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#5E5258]">{t(language, 'subtotal')}</span>
                <span className="font-semibold text-[#1F1A1D]">
                  {formatTaka(cartSubtotal, language)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E5258]">{t(language, 'deliveryCharge')}</span>
                <span className="text-[#6E6067]">
                  {formatTaka(settings.deliveryChargeInsideDhaka, language)} –{' '}
                  {formatTaka(settings.deliveryChargeOutsideDhaka, language)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="btn-pink w-full h-12 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{t(language, 'proceedCheckout')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              to="/shop"
              className="block text-center text-sm font-medium text-[#6E6067] hover:text-[#DB2777]"
            >
              {t(language, 'continueShopping')}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
