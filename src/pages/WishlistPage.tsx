import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { ProductCard } from '../components/ProductCard';

export const WishlistPage: React.FC = () => {
  const { products, wishlist, language } = useStore();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1F1A1D]">
        {t(language, 'yourWishlist')}
      </h1>

      {savedProducts.length === 0 ? (
        <div className="mt-10 bg-white rounded-3xl border border-[#EFE9EC] p-14 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#FDF2F8] text-[#EC4899] flex items-center justify-center mb-4">
            <Heart className="w-7 h-7" />
          </div>
          <h2 className="font-sans text-xl font-bold text-[#1F1A1D]">
            {t(language, 'emptyWishlist')}
          </h2>
          <p className="mt-2 text-sm text-[#7B6D74]">{t(language, 'emptyWishlistSub')}</p>
          <Link
            to="/shop"
            className="mt-6 btn-pink h-12 px-7 rounded-full text-sm font-semibold inline-flex items-center gap-2"
          >
            {t(language, 'shopNow')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
