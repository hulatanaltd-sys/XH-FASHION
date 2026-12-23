import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { computeDiscountPercent } from '../lib/format';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/Skeletons';

type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'discount';

export const ShopPage: React.FC = () => {
  const { products, categories, catalogLoading, language } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'all';
  const initialFilter = searchParams.get('filter') || '';

  const [queryText, setQueryText] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [flagFilter, setFlagFilter] = useState(initialFilter);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync URL query params if user clicks nav links while already on /shop
  React.useEffect(() => {
    setQueryText(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || 'all');
    setFlagFilter(searchParams.get('filter') || '');
  }, [searchParams]);

  const categoryOptions = useMemo(() => {
    const names = new Set<string>();
    categories.forEach((c) => {
      if (c.name) names.add(c.name);
    });
    products.forEach((p) => {
      if (p.category) names.add(p.category);
    });
    return Array.from(names);
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    const min = minPrice.trim() !== '' ? Number(minPrice) : null;
    const max = maxPrice.trim() !== '' ? Number(maxPrice) : null;

    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
      if (flagFilter === 'new' && !p.newArrival) return false;
      if (flagFilter === 'featured' && !p.featured) return false;
      if (flagFilter === 'sale' && !p.onSale && !(p.oldPrice && p.oldPrice > p.price)) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.category} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (min != null && Number.isFinite(min) && p.price < min) return false;
      if (max != null && Number.isFinite(max) && p.price > max) return false;
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'discount') {
        const da = a.discountPercent || computeDiscountPercent(a.price, a.oldPrice);
        const db = b.discountPercent || computeDiscountPercent(b.price, b.oldPrice);
        return db - da;
      }
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
    return sorted;
  }, [products, selectedCategory, flagFilter, queryText, minPrice, maxPrice, sortBy]);

  const clearFilters = () => {
    setQueryText('');
    setSelectedCategory('all');
    setMinPrice('');
    setMaxPrice('');
    setFlagFilter('');
    setSortBy('newest');
    setSearchParams({});
  };

  const hasActiveFilters =
    queryText.trim() !== '' ||
    selectedCategory !== 'all' ||
    minPrice.trim() !== '' ||
    maxPrice.trim() !== '' ||
    flagFilter !== '';

  const pageHeading =
    flagFilter === 'new'
      ? t(language, 'newArrivals')
      : flagFilter === 'sale'
      ? t(language, 'saleItems')
      : flagFilter === 'featured'
      ? t(language, 'featuredProducts')
      : selectedCategory !== 'all'
      ? selectedCategory
      : t(language, 'shop');

  const FilterPanel = (
    <div className="space-y-6">
      {/* Collection filter */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6067] mb-3">
          Collections
        </h3>
        <div className="flex flex-wrap gap-2">
          {[
            { id: '', label: t(language, 'allCategories') },
            { id: 'new', label: t(language, 'newArrivals') },
            { id: 'featured', label: t(language, 'featuredTag') },
            { id: 'sale', label: t(language, 'sale') },
          ].map((item) => (
            <button
              key={item.id || 'all-col'}
              type="button"
              onClick={() => setFlagFilter(item.id)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                flagFilter === item.id
                  ? 'bg-[#EC4899] text-white'
                  : 'bg-[#F5F2F4] text-[#3B3136] hover:bg-[#FCE7F3] hover:text-[#9D174D]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category filter */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6067] mb-3">
          {t(language, 'shopByCategory')}
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#FDF2F8] text-[#DB2777] font-semibold'
                : 'text-[#4A4045] hover:bg-[#F7F4F6]'
            }`}
          >
            {t(language, 'allCategories')}
          </button>
          {categoryOptions.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                selectedCategory.toLowerCase() === cat.toLowerCase()
                  ? 'bg-[#FDF2F8] text-[#DB2777] font-semibold'
                  : 'text-[#4A4045] hover:bg-[#F7F4F6]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6067] mb-3">
          {t(language, 'priceRange')}
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder={t(language, 'minPrice')}
            className="h-10 px-3 rounded-xl border border-[#E7E0E4] bg-white text-sm tabular-nums focus:outline-none focus:border-[#EC4899]"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder={t(language, 'maxPrice')}
            className="h-10 px-3 rounded-xl border border-[#E7E0E4] bg-white text-sm tabular-nums focus:outline-none focus:border-[#EC4899]"
          />
        </div>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="w-full h-10 rounded-full border border-[#DFD6DB] text-xs font-semibold text-[#4A4045] hover:border-[#EC4899] hover:text-[#DB2777] transition-colors cursor-pointer"
        >
          {t(language, 'clearFilters')}
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header & Search/Sort */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-8 border-b border-[#EFE9EC]">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1F1A1D]">
            {pageHeading}
          </h1>
          <p className="mt-2 text-sm text-[#7B6D74] tabular-nums">
            {filteredProducts.length} {t(language, 'productsCount')}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-[#8A7B82] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder={t(language, 'searchPlaceholder')}
              className="w-full h-11 pl-11 pr-4 rounded-full bg-white border border-[#E7E0E4] text-sm focus:outline-none focus:border-[#EC4899]"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden h-11 px-4 rounded-full border border-[#E7E0E4] bg-white text-sm font-semibold text-[#1F1A1D] inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#EC4899]" />
              {t(language, 'filters')}
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label={t(language, 'sortBy')}
              className="h-11 px-4 rounded-full border border-[#E7E0E4] bg-white text-sm font-medium text-[#1F1A1D] focus:outline-none focus:border-[#EC4899] cursor-pointer flex-1 sm:flex-none"
            >
              <option value="newest">{t(language, 'sortNewest')}</option>
              <option value="price_asc">{t(language, 'sortPriceLow')}</option>
              <option value="price_desc">{t(language, 'sortPriceHigh')}</option>
              <option value="discount">{t(language, 'sortDiscount')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-8">
        <aside className="hidden lg:block bg-white rounded-3xl border border-[#EFE9EC] p-6 h-fit sticky top-28">
          {FilterPanel}
        </aside>

        <div>
          {catalogLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#EFE9EC] p-12 text-center">
              <h2 className="font-sans text-lg font-bold text-[#1F1A1D]">
                {products.length === 0
                  ? t(language, 'noProductsTitle')
                  : t(language, 'noMatchTitle')}
              </h2>
              <p className="mt-2 text-sm text-[#7B6D74]">
                {products.length === 0
                  ? t(language, 'noProductsSub')
                  : t(language, 'noMatchSub')}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 btn-pink h-11 px-6 rounded-full text-sm font-semibold cursor-pointer"
                >
                  {t(language, 'clearFilters')}
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div
            className="absolute inset-0 bg-[#1F1A1D]/45"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="absolute right-0 top-0 bottom-0 w-80 max-w-[88vw] bg-white shadow-2xl flex flex-col">
            <div className="px-6 h-16 border-b border-[#EFE9EC] flex items-center justify-between">
              <h2 className="font-sans text-base font-bold text-[#1F1A1D]">
                {t(language, 'filters')}
              </h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-2 rounded-full text-[#5E5258] hover:bg-[#FDF2F8] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{FilterPanel}</div>
            <div className="p-4 border-t border-[#EFE9EC]">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="btn-pink w-full h-11 rounded-full text-sm font-semibold cursor-pointer"
              >
                Show {filteredProducts.length} {t(language, 'productsCount')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
