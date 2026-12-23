import React, { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { BRAND_ASSETS } from '../lib/constants';
import { SafeImage } from '../components/SafeImage';

export const WomenPage: React.FC = () => {
  const { products, categories, language } = useStore();
  const [selectedCat, setSelectedCat] = useState('all');

  const filtered = useMemo(() => {
    if (selectedCat === 'all') return products;
    return products.filter((p) => p.category.toLowerCase() === selectedCat.toLowerCase());
  }, [products, selectedCat]);

  return (
    <div className="space-y-10 pb-8">
      <section className="relative overflow-hidden" style={{ backgroundColor: 'var(--color-rose-blush)' }}>
        <SafeImage
          src={BRAND_ASSETS.heroBanner}
          alt="Women's Collection"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--color-rose-deep)' }}>
            {language === 'bn' ? 'মহিলাদের কালেকশন' : "Women's Boutique"}
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold text-[#1F1A1D]">
            {language === 'bn' ? 'ফিমেল ফ্যাশন কালেকশন' : "Women's Collection"}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#5E5258] max-w-lg">
            {language === 'bn'
              ? 'থ্রি-পিস, শাড়ি, কুর্তি, কো-অর্ড সেট এবং উৎসবের আভিজাত্যপূর্ণ পোশাক।'
              : 'Curated Three-Piece sets, Silk Sarees, Kurtis, Co-ords, and festive pieces tailored for comfort and elegance.'}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCat('all')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              selectedCat === 'all'
                ? 'text-white'
                : 'bg-white border border-[#E5DCE0] text-[#4A4045]'
            }`}
            style={selectedCat === 'all' ? { backgroundColor: 'var(--color-rose-deep)' } : undefined}
          >
            {language === 'bn' ? 'সকল' : 'All'}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCat(cat.name)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                selectedCat.toLowerCase() === cat.name.toLowerCase()
                  ? 'text-white'
                  : 'bg-white border border-[#E5DCE0] text-[#4A4045]'
              }`}
              style={
                selectedCat.toLowerCase() === cat.name.toLowerCase()
                  ? { backgroundColor: 'var(--color-rose-deep)' }
                  : undefined
              }
            >
              {language === 'bn' && cat.nameBn ? cat.nameBn : cat.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
};
