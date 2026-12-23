import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  FolderKanban,
  LayoutDashboard,
  Lock,
  Package,
  RefreshCw,
  Settings,
  ShoppingBag,
  Wand2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AdminLoginPage } from './AdminLoginPage';
import { DashboardTab } from './DashboardTab';
import { SiteBuilderTab } from './SiteBuilderTab';
import { ProductsTab } from './ProductsTab';
import { OrdersTab } from './OrdersTab';
import { CategoriesTab } from './CategoriesTab';
import { SpotlightPopupTab } from './SpotlightPopupTab';
import { SettingsTab } from './SettingsTab';

type AdminTab =
  | 'dashboard'
  | 'site-builder'
  | 'products'
  | 'orders'
  | 'categories'
  | 'spotlight'
  | 'settings';

export const AdminLayout: React.FC = () => {
  const {
    products,
    categories,
    settings,
    orders,
    customers,
    refreshCatalog,
    adminUnlocked,
    lockAdmin,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [syncing, setSyncing] = useState(false);

  if (!adminUnlocked) {
    return <AdminLoginPage />;
  }

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'site-builder', label: 'Site Builder', icon: Wand2 },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'categories', label: 'Categories', icon: FolderKanban },
    { id: 'spotlight', label: 'Spotlight Popup', icon: Flame },
    { id: 'settings', label: 'Website Settings', icon: Settings },
  ];

  const handleSync = async () => {
    setSyncing(true);
    try {
      await refreshCatalog();
      showToast('Store data synced.');
    } finally {
      setSyncing(false);
    }
  };

  const pendingCount = orders.filter((o) => o.status === 'Pending').length;

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col">
      {/* Top Control Panel Header matching reference screenshots */}
      <header className="bg-white border-b border-[#EFE9EC] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-3.5 sm:py-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <Link
                to="/"
                className="font-sans text-lg sm:text-2xl font-bold text-[#1F1A1D] tracking-tight block truncate"
              >
                XH Fashion Control Panel
              </Link>
              <p className="text-[11px] sm:text-xs text-[#7B6D74] truncate">
                Storefront, Orders, Site Builder & Spotlight Pop-up
              </p>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Link
                to="/"
                className="h-9 px-3 rounded-full border border-[#E5DCE0] bg-white hover:border-[var(--color-rose-brand)] text-xs font-semibold text-[#1F1A1D] inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>Store</span>
              </Link>

              <button
                type="button"
                onClick={handleSync}
                disabled={syncing}
                className="h-9 px-3 sm:px-3.5 rounded-full border border-[#E5DCE0] bg-white hover:border-[var(--color-rose-brand)] text-xs font-semibold text-[#1F1A1D] inline-flex items-center gap-1.5 cursor-pointer"
                aria-label="Sync store data"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Sync</span>
              </button>

              <button
                type="button"
                onClick={lockAdmin}
                className="h-9 px-3 sm:px-3.5 rounded-full border border-[#E5DCE0] bg-white hover:border-rose-300 hover:text-rose-600 text-xs font-semibold text-[#1F1A1D] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Lock Panel</span>
              </button>
            </div>
          </div>

          {/* Horizontal Tab Bar — touch-scrollable on phones, spacious on PC */}
          <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar -mb-px -mx-1 px-1">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-3.5 sm:px-4 py-3.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--color-rose-brand)] text-[var(--color-rose-deep)] bg-[var(--color-rose-blush)]/70 rounded-t-xl'
                      : 'border-transparent text-[#4A4045] hover:text-[#1F1A1D]'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.id === 'orders' && pendingCount > 0 && (
                    <span
                      className="px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums"
                      style={{ backgroundColor: 'var(--color-rose-deep)', color: 'var(--btn-text)' }}
                    >
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'dashboard' && (
          <DashboardTab
            orders={orders}
            products={products}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}
        {activeTab === 'site-builder' && <SiteBuilderTab />}
        {activeTab === 'products' && (
          <ProductsTab products={products} categories={categories} onChanged={refreshCatalog} />
        )}
        {activeTab === 'orders' && <OrdersTab orders={orders} customers={customers} />}
        {activeTab === 'categories' && (
          <CategoriesTab categories={categories} onChanged={refreshCatalog} />
        )}
        {activeTab === 'spotlight' && <SpotlightPopupTab />}
        {activeTab === 'settings' && (
          <SettingsTab settings={settings} onChanged={refreshCatalog} />
        )}
      </main>
    </div>
  );
};
