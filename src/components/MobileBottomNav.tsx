import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, PackageCheck, ShoppingBag, Sparkles, Store } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const MobileBottomNav: React.FC = () => {
  const { cartCount, setCartOpen, language } = useStore();

  const itemClass = (isActive: boolean) =>
    `flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition-colors ${
      isActive ? 'text-[var(--color-rose-deep)]' : 'text-[#6E6067]'
    }`;

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EFE9EC] shadow-[0_-8px_24px_-12px_rgba(31,26,29,0.14)] px-2 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-15">
        <NavLink to="/" end className={({ isActive }) => itemClass(isActive)}>
          <Home className="w-[19px] h-[19px]" />
          <span className="truncate">{language === 'bn' ? 'হোম' : 'Home'}</span>
        </NavLink>

        <NavLink to="/women" className={({ isActive }) => itemClass(isActive)}>
          <Sparkles className="w-[19px] h-[19px]" />
          <span className="truncate">{language === 'bn' ? 'ফিমেল' : 'Women'}</span>
        </NavLink>

        <NavLink to="/shop" className={({ isActive }) => itemClass(isActive)}>
          <Store className="w-[19px] h-[19px]" />
          <span className="truncate">{language === 'bn' ? 'শপ' : 'Shop'}</span>
        </NavLink>

        <NavLink to="/account" className={({ isActive }) => itemClass(isActive)}>
          <PackageCheck className="w-[19px] h-[19px]" />
          <span className="truncate">{language === 'bn' ? 'অর্ডার' : 'Orders'}</span>
        </NavLink>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="relative flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold text-[#6E6067] cursor-pointer"
        >
          <div className="relative">
            <ShoppingBag className="w-[19px] h-[19px]" style={{ color: 'var(--color-rose-deep)' }} />
            {cartCount > 0 && (
              <span
                className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums"
                style={{ backgroundColor: 'var(--color-rose-deep)', color: 'var(--btn-text)' }}
              >
                {cartCount}
              </span>
            )}
          </div>
          <span className="truncate">{language === 'bn' ? 'কার্ট' : 'Cart'}</span>
        </button>
      </div>
    </nav>
  );
};
