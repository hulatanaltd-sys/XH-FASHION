import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';

export const Navbar: React.FC = () => {
  const {
    cartCount,
    wishlist,
    setCartOpen,
    language,
    setLanguage,
    settings,
    currentCustomer,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const announcement =
    language === 'bn' ? settings.announcementTextBn : settings.announcementText;

  const visibleNavItems = (settings.navMenu || []).filter((item) => item.visible);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#EFE9EC]">
      {/* Slim announcement bar */}
      <div className="bg-[#1F1A1D] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4 text-[12px]">
          <p className="truncate font-medium tracking-wide text-white/90">{announcement}</p>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
              className="text-white/90 hover:text-[var(--color-rose-brand)] transition-colors font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Toggle language"
            >
              {language === 'en' ? 'বাংলা' : 'EN'}
            </button>
          </div>
        </div>
      </div>

      {/* Main single-row header driven dynamically by Site Builder */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="md:hidden p-2 -ml-2 rounded-full text-[#1F1A1D] hover:bg-[var(--color-rose-blush)] transition-colors cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link
            to="/"
            className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#1F1A1D] whitespace-nowrap shrink-0"
          >
            XH <span style={{ color: 'var(--color-rose-brand)' }}>Fashion</span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4A4045] overflow-x-auto no-scrollbar">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.id}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[var(--color-rose-deep)] ${
                  isActive && (item.to === '/' || item.to === '/women' || item.to === '/account')
                    ? 'font-semibold text-[var(--color-rose-deep)]'
                    : ''
                }`
              }
            >
              {language === 'bn' && item.labelBn ? item.labelBn : item.labelEn}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="p-2.5 rounded-full text-[#3B3136] hover:text-[var(--color-rose-deep)] hover:bg-[var(--color-rose-blush)] transition-colors cursor-pointer"
            aria-label="Search"
          >
            <Search className="w-[19px] h-[19px]" />
          </button>

          <Link
            to="/account"
            className="relative p-2.5 rounded-full text-[#3B3136] hover:text-[var(--color-rose-deep)] hover:bg-[var(--color-rose-blush)] transition-colors"
            aria-label="My Account"
            title={currentCustomer ? currentCustomer.fullName : 'My Account / Orders'}
          >
            <User className="w-[19px] h-[19px]" />
            {currentCustomer && (
              <span
                className="w-2 h-2 rounded-full absolute top-2 right-2"
                style={{ backgroundColor: 'var(--color-rose-brand)' }}
              />
            )}
          </Link>

          <Link
            to="/wishlist"
            className="relative p-2.5 rounded-full text-[#3B3136] hover:text-[var(--color-rose-deep)] hover:bg-[var(--color-rose-blush)] transition-colors"
            aria-label={t(language, 'wishlist')}
          >
            <Heart className="w-[19px] h-[19px]" />
            {wishlist.length > 0 && (
              <span
                className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums"
                style={{ backgroundColor: 'var(--color-rose-soft)', color: 'var(--color-rose-deep)' }}
              >
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-2 pl-3 pr-3.5 py-2 rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0"
            style={{ backgroundColor: 'var(--color-rose-blush)', color: 'var(--color-rose-deep)' }}
            aria-label={t(language, 'cart')}
          >
            <ShoppingBag className="w-[18px] h-[18px]" />
            <span className="text-xs font-bold tabular-nums">{cartCount}</span>
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-[#EFE9EC] bg-white">
          <form
            onSubmit={handleSearch}
            className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8A7B82] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t(language, 'searchPlaceholder')}
                className="w-full h-11 pl-11 pr-4 rounded-full bg-[#F8F6F7] border border-[#E7E0E4] text-sm text-[#1F1A1D] placeholder:text-[#8A7B82] focus:outline-none focus:border-[var(--color-rose-brand)] focus:bg-white transition-colors"
              />
            </div>
            <button
              type="submit"
              className="btn-pink h-11 px-5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(language, 'shop')}
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="p-2.5 rounded-full text-[#5E5258] hover:bg-[#F5F2F4] cursor-pointer"
              aria-label={t(language, 'close')}
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="fixed inset-0 z-[80] md:hidden">
          <div
            className="absolute inset-0 bg-[#1F1A1D]/45 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 w-76 max-w-[84vw] bg-white shadow-2xl flex flex-col">
            <div className="px-5 h-16 border-b border-[#EFE9EC] flex items-center justify-between">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="font-display text-2xl font-bold text-[#1F1A1D]"
              >
                XH <span style={{ color: 'var(--color-rose-brand)' }}>Fashion</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-full text-[#5E5258] hover:bg-[var(--color-rose-blush)] cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSearch} className="p-4 border-b border-[#EFE9EC]">
              <div className="relative">
                <Search className="w-4 h-4 text-[#8A7B82] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t(language, 'searchPlaceholder')}
                  className="w-full h-11 pl-10 pr-4 rounded-full bg-[#F8F6F7] border border-[#E7E0E4] text-sm focus:outline-none focus:border-[var(--color-rose-brand)]"
                />
              </div>
            </form>

            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {visibleNavItems.map((item) => (
                <Link
                  key={item.id}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="block px-4 py-3.5 rounded-2xl text-[15px] font-medium text-[#1F1A1D] hover:bg-[var(--color-rose-blush)] hover:text-[var(--color-rose-deep)] transition-colors"
                >
                  {language === 'bn' && item.labelBn ? item.labelBn : item.labelEn}
                </Link>
              ))}
              <Link
                to="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-3.5 rounded-2xl text-[15px] font-medium text-[#1F1A1D] hover:bg-[var(--color-rose-blush)] hover:text-[var(--color-rose-deep)] transition-colors"
              >
                {t(language, 'wishlist')} ({wishlist.length})
              </Link>
              <Link
                to="/cart"
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-3.5 rounded-2xl text-[15px] font-medium text-[#1F1A1D] hover:bg-[var(--color-rose-blush)] hover:text-[var(--color-rose-deep)] transition-colors"
              >
                {t(language, 'cart')} ({cartCount})
              </Link>
            </nav>

            <div className="p-4 border-t border-[#EFE9EC] flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
                className="px-4 py-2 rounded-full font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--color-rose-blush)', color: 'var(--color-rose-deep)' }}
              >
                {language === 'en' ? 'বাংলায় দেখুন' : 'View in English'}
              </button>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="text-xs font-medium text-[#7B6D74] hover:text-[var(--color-rose-deep)]"
              >
                Control Panel
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
