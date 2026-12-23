import React, { useState } from 'react';
import { Flame, Save } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SpotlightConfig, SpotlightPosition } from '../../types';
import { formatTaka } from '../../lib/format';
import { SafeImage } from '../../components/SafeImage';

export const SpotlightPopupTab: React.FC = () => {
  const { products, settings, saveSettings, showToast } = useStore();
  const [cfg, setCfg] = useState<SpotlightConfig>(settings.spotlight);
  const [saving, setSaving] = useState(false);

  const toggleProduct = (productId: string) => {
    setCfg((prev) => ({
      ...prev,
      productIds: prev.productIds.includes(productId)
        ? prev.productIds.filter((id) => id !== productId)
        : [...prev.productIds, productId],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSettings({
        spotlight: {
          ...cfg,
          initialDelaySec: Math.max(3, Number(cfg.initialDelaySec) || 8),
          repeatIntervalSec: Math.max(10, Number(cfg.repeatIntervalSec) || 45),
          maxShowsPerSession: Math.max(0, Number(cfg.maxShowsPerSession) || 0),
        },
      });
      showToast('Spotlight Pop-up settings saved live!');
    } finally {
      setSaving(false);
    }
  };

  const previewProduct =
    products.find((p) => cfg.productIds.includes(p.id)) || products[0] || null;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="bg-white rounded-3xl border border-[#EFE9EC] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans text-lg font-bold text-[#1F1A1D]">
            Spotlight Pop-up Scheduler
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#7B6D74]">
            Automatically showcase your high-demand products as timed pop-ups across the storefront.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="btn-pink h-11 px-6 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Pop-up Settings'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        <div className="space-y-6">
          {/* Enable & Timing Controls */}
          <div className="bg-white rounded-3xl border border-[#EFE9EC] p-6 space-y-5">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm font-bold text-[#1F1A1D]">Enable Spotlight Pop-up</p>
                <p className="text-xs text-[#7B6D74]">
                  When turned on, selected products rotate automatically on customer pages.
                </p>
              </div>
              <input
                type="checkbox"
                checked={cfg.enabled}
                onChange={(e) => setCfg((p) => ({ ...p, enabled: e.target.checked }))}
                className="w-5 h-5 accent-[#EC4899] cursor-pointer"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#F2ECEF]">
              <div>
                <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                  First Pop-up Delay (sec)
                </label>
                <input
                  type="number"
                  min={3}
                  max={300}
                  value={cfg.initialDelaySec}
                  onChange={(e) => setCfg((p) => ({ ...p, initialDelaySec: Number(e.target.value) }))}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5DCE0] text-sm tabular-nums focus:outline-none focus:border-[#EC4899]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                  Repeat Every (seconds)
                </label>
                <input
                  type="number"
                  min={10}
                  max={3600}
                  value={cfg.repeatIntervalSec}
                  onChange={(e) => setCfg((p) => ({ ...p, repeatIntervalSec: Number(e.target.value) }))}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5DCE0] text-sm tabular-nums focus:outline-none focus:border-[#EC4899]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                  Max Shows (0 = loop)
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={cfg.maxShowsPerSession}
                  onChange={(e) => setCfg((p) => ({ ...p, maxShowsPerSession: Number(e.target.value) }))}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5DCE0] text-sm tabular-nums focus:outline-none focus:border-[#EC4899]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                  Badge Label
                </label>
                <input
                  type="text"
                  value={cfg.badgeText}
                  onChange={(e) => setCfg((p) => ({ ...p, badgeText: e.target.value }))}
                  placeholder="Hot Pick"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5DCE0] text-sm focus:outline-none focus:border-[#EC4899]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                  Button Text
                </label>
                <input
                  type="text"
                  value={cfg.ctaText}
                  onChange={(e) => setCfg((p) => ({ ...p, ctaText: e.target.value }))}
                  placeholder="Shop Now"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5DCE0] text-sm focus:outline-none focus:border-[#EC4899]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                  Screen Position
                </label>
                <select
                  value={cfg.position}
                  onChange={(e) => setCfg((p) => ({ ...p, position: e.target.value as SpotlightPosition }))}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5DCE0] bg-white text-sm focus:outline-none focus:border-[#EC4899]"
                >
                  <option value="bottom-left">Bottom Left Card</option>
                  <option value="bottom-right">Bottom Right Card</option>
                  <option value="center">Center Modal</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Picker */}
          <div className="bg-white rounded-3xl border border-[#EFE9EC] p-6 space-y-4">
            <div>
              <h3 className="font-sans text-base font-bold text-[#1F1A1D]">
                Select Products to Rotate ({cfg.productIds.length} selected)
              </h3>
              <p className="text-xs text-[#7B6D74]">
                Tap products you want promoted periodically inside the Spotlight Pop-up.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {products.map((product) => {
                const selected = cfg.productIds.includes(product.id);
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => toggleProduct(product.id)}
                    className={`p-3 rounded-2xl border flex items-center gap-3 text-left transition-all cursor-pointer ${
                      selected
                        ? 'border-[#EC4899] bg-[#FDF2F8]'
                        : 'border-[#EFE9EC] bg-white hover:border-[#F472B6]'
                    }`}
                  >
                    <div className="w-12 h-14 rounded-xl overflow-hidden bg-[#F8F3F5] shrink-0">
                      <SafeImage src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#1F1A1D] truncate">{product.name}</p>
                      <p className="text-xs text-[#DB2777] font-semibold tabular-nums mt-0.5">
                        {formatTaka(product.price)}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      readOnly
                      checked={selected}
                      className="w-4 h-4 accent-[#EC4899] shrink-0 pointer-events-none"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Card Preview */}
        <div className="bg-white rounded-3xl border border-[#EFE9EC] p-6 space-y-4 lg:sticky lg:top-24">
          <p className="text-xs font-bold uppercase tracking-wider text-[#7B6D74]">
            Live Pop-up Preview
          </p>
          {previewProduct ? (
            <div className="rounded-2xl border border-[#EFE9EC] shadow-lg p-3.5 flex gap-3.5 items-center bg-white">
              <div className="w-20 h-24 rounded-xl overflow-hidden bg-[#F8F3F5] shrink-0">
                <SafeImage src={previewProduct.images[0]} alt={previewProduct.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-white bg-[#DB2777]">
                  <Flame className="w-3 h-3" />
                  {cfg.badgeText || 'Hot Pick'}
                </span>
                <p className="mt-1.5 text-sm font-bold text-[#1F1A1D] line-clamp-2 leading-snug">
                  {previewProduct.name}
                </p>
                <p className="mt-1 text-sm font-bold text-[#DB2777] tabular-nums">
                  {formatTaka(previewProduct.price)}
                </p>
                <span className="mt-2 inline-block btn-pink px-3.5 py-1.5 rounded-full text-[11px] font-semibold">
                  {cfg.ctaText || 'Shop Now'}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#7B6D74]">Add products first to preview the popup.</p>
          )}
          <p className="text-[11px] text-[#7B6D74] leading-relaxed">
            Runs every <strong>{cfg.repeatIntervalSec}s</strong> after an initial{' '}
            <strong>{cfg.initialDelaySec}s</strong> delay ({cfg.position}).
          </p>
        </div>
      </div>
    </form>
  );
};
