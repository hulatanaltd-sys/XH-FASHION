import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Type,
  Zap,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  BANGLA_FONT_OPTIONS,
  DEFAULT_NAV_MENU,
  DEFAULT_THEME_CONFIG,
  FONT_PAIRINGS,
  THEME_PRESETS,
} from '../../lib/starterData';
import {
  ButtonAnimationStyle,
  NavMenuItem,
  SectionVisibility,
  ThemeConfig,
} from '../../types';

interface ColorHexFieldProps {
  label: string;
  hint?: string;
  value: string;
  onChange: (hex: string) => void;
}

const normalizeHexInput = (val: string) => {
  const cleaned = val.trim();
  if (!cleaned) return '';
  return cleaned.startsWith('#') ? cleaned.slice(0, 7) : `#${cleaned.slice(0, 6)}`;
};

const isFullHex = (val: string) => /^#[0-9a-fA-F]{6}$/.test(val);

const ColorHexField: React.FC<ColorHexFieldProps> = ({ label, hint, value, onChange }) => {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const handleTextChange = (raw: string) => {
    const next = normalizeHexInput(raw);
    setDraft(next);
    if (isFullHex(next)) {
      onChange(next.toUpperCase());
    }
  };

  return (
    <div className="p-3.5 rounded-2xl border border-[#EFE9EC] bg-[#FAFAFA] space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#1F1A1D]">{label}</span>
        {hint && <span className="text-[11px] text-[#8A7B82]">{hint}</span>}
      </div>
      <div className="flex items-center gap-2.5">
        <label className="relative w-10 h-10 rounded-xl overflow-hidden border border-[#DFD6DB] shrink-0 cursor-pointer shadow-xs">
          <input
            type="color"
            value={isFullHex(value) ? value : '#EC4899'}
            onChange={(e) => {
              const upper = e.target.value.toUpperCase();
              setDraft(upper);
              onChange(upper);
            }}
            className="absolute -inset-2 w-14 h-14 cursor-pointer border-0 bg-transparent"
            aria-label={label}
          />
        </label>
        <input
          type="text"
          value={draft}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={() => {
            if (!isFullHex(draft)) setDraft(value);
          }}
          placeholder="#EC4899"
          spellCheck={false}
          className="flex-1 h-10 px-3 rounded-xl border border-[#E5DCE0] bg-white text-xs sm:text-sm font-mono uppercase text-[#1F1A1D] focus:outline-none focus:border-[var(--color-rose-brand)]"
        />
      </div>
    </div>
  );
};

const GRADIENT_ANGLES = [45, 90, 135, 180];

const ANIMATION_OPTIONS: {
  id: ButtonAnimationStyle;
  label: string;
  desc: string;
}[] = [
  { id: 'shimmer', label: 'Shimmer Sweep', desc: 'হালকা আলো ঝলকানো অ্যানিমেশন' },
  { id: 'pulse', label: 'Soft Pulse Glow', desc: 'বাটনের চারপাশে নরম গ্লো' },
  { id: 'bounce', label: 'Gentle Float', desc: 'হালকা ওঠানামা অ্যানিমেশন' },
  { id: 'none', label: 'Minimal / Static', desc: 'কোনো অতিরিক্ত অ্যানিমেশন নেই' },
];

export const SiteBuilderTab: React.FC = () => {
  const { settings, saveSettings, showToast } = useStore();

  useEffect(() => {
    const id = 'xh-builder-preview-fonts';
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@400;600;700&family=Baloo+Da+2:wght@400;600;700&family=DM+Sans:wght@400;600;700&family=Fraunces:wght@600;700&family=Hind+Siliguri:wght@400;600;700&family=Manrope:wght@400;600;700&family=Mina:wght@400;700&family=Outfit:wght@500;600;700&family=Playfair+Display:wght@600;700&family=Tiro+Bangla:ital@0;1&display=swap';
    document.head.appendChild(link);
  }, []);
  const [navMenu, setNavMenu] = useState<NavMenuItem[]>(
    settings.navMenu?.length ? settings.navMenu : DEFAULT_NAV_MENU
  );
  const [theme, setTheme] = useState<ThemeConfig>({
    ...DEFAULT_THEME_CONFIG,
    ...(settings.theme || {}),
    sectionVisibility: {
      ...DEFAULT_THEME_CONFIG.sectionVisibility,
      ...(settings.theme?.sectionVisibility || {}),
    },
  });
  const [saving, setSaving] = useState(false);

  const angle = typeof theme.gradientAngle === 'number' ? theme.gradientAngle : 135;
  const pageBg = theme.pageBg || '#FAFAFA';
  const pageBgEnd = theme.pageBgEnd || '#FFF1F7';
  const buttonText = theme.buttonTextColor || '#FFFFFF';
  const buttonAnim = theme.buttonAnimation || 'shimmer';
  const activeBnFont =
    BANGLA_FONT_OPTIONS.find((f) => f.id === theme.banglaFontId) || BANGLA_FONT_OPTIONS[0];
  const activeEnPair =
    FONT_PAIRINGS.find((p) => p.id === theme.fontPairId) || FONT_PAIRINGS[0];

  const previewPageStyle = {
    background: theme.pageBgGradient
      ? `linear-gradient(${angle}deg, ${pageBg} 0%, ${pageBgEnd} 100%)`
      : pageBg,
  };

  const previewBtnStyle = {
    background: theme.gradientEnabled
      ? `linear-gradient(${angle}deg, ${theme.primaryColor} 0%, ${theme.primaryDeep} 100%)`
      : theme.primaryDeep,
    color: buttonText,
  };

  const updateNavItem = (index: number, patch: Partial<NavMenuItem>) => {
    setNavMenu((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const moveNavItem = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= navMenu.length) return;
    setNavMenu((prev) => {
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const addNavItem = () => {
    if (navMenu.length >= 12) return;
    setNavMenu((prev) => [
      ...prev,
      {
        id: `nav-${Date.now()}`,
        labelEn: 'New Link',
        labelBn: 'নতুন লিংক',
        to: '/shop',
        visible: true,
      },
    ]);
  };

  const removeNavItem = (index: number) => {
    setNavMenu((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleSection = (key: keyof SectionVisibility) => {
    setTheme((prev) => ({
      ...prev,
      sectionVisibility: {
        ...prev.sectionVisibility,
        [key]: !prev.sectionVisibility[key],
      },
    }));
  };

  const applyPreset = (preset: (typeof THEME_PRESETS)[number]) => {
    setTheme((prev) => ({
      ...prev,
      primaryColor: preset.primaryColor,
      primaryDeep: preset.primaryDeep,
      softBg: preset.softBg,
      blushBg: preset.blushBg,
      pageBg: preset.pageBg,
      pageBgEnd: preset.pageBgEnd,
      buttonTextColor: preset.buttonTextColor,
      gradientEnabled: true,
    }));
  };

  const handleResetTheme = () => {
    setTheme(DEFAULT_THEME_CONFIG);
    showToast('Default theme restored — click Publish to apply live.', 'info');
  };

  const handlePublish = async () => {
    setSaving(true);
    try {
      await saveSettings({ navMenu, theme });
      showToast('Site theme, colors, fonts & layout published live!');
    } finally {
      setSaving(false);
    }
  };

  const sectionLabels: { key: keyof SectionVisibility; label: string }[] = [
    { key: 'hero', label: 'Hero Campaign Banner' },
    { key: 'trustStrip', label: '4-Column Trust Strip' },
    { key: 'categories', label: 'Shop by Category Carousel' },
    { key: 'newArrivals', label: 'New Arrivals Grid' },
    { key: 'promoBanner', label: 'Promotional Editorial Banner' },
    { key: 'featured', label: 'Featured Collection Grid' },
    { key: 'sale', label: 'Sale Items Grid' },
    { key: 'craftStory', label: 'About / Craftsmanship Split' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-3xl border border-[#EFE9EC] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans text-lg font-bold text-[#1F1A1D]">
            Visual Site & Theme Builder
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#7B6D74]">
            Customize top menu buttons, background & button gradients with hex codes, Bengali/English fonts, and live CTA animations.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetTheme}
            className="h-11 px-4 rounded-2xl border border-[#E5DCE0] bg-white hover:border-[#EC4899] text-xs font-semibold text-[#4A4045] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={handlePublish}
            disabled={saving}
            className="btn-pink h-11 px-5 sm:px-6 rounded-2xl text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Publishing...' : 'Publish Site Changes'}</span>
          </button>
        </div>
      </div>

      {/* Live Visual Preview Card */}
      <div className="rounded-3xl border border-[#EFE9EC] overflow-hidden shadow-xs">
        <div className="bg-white px-5 py-3 border-b border-[#EFE9EC] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6E6067]">
            <Sparkles className="w-3.5 h-3.5" style={{ color: theme.primaryDeep }} />
            <span>Live Theme Preview (Desktop & Mobile)</span>
          </div>
          <span className="text-[11px] font-medium text-[#8A7B82] hidden sm:inline">
            বাংলা ফন্ট: {activeBnFont.label}
          </span>
        </div>
        <div className="p-5 sm:p-7 transition-all duration-300" style={previewPageStyle}>
          <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#EFE9EC] p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span
                className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                style={{ backgroundColor: theme.softBg, color: theme.primaryDeep }}
              >
                New Arrival • নতুন কালেকশন
              </span>
              <h4
                className="text-xl sm:text-2xl font-bold text-[#1F1A1D]"
                style={{ fontFamily: `${activeEnPair.englishDisplay}, ${activeBnFont.family}, serif` }}
              >
                XH Fashion Boutique
              </h4>
              <p
                className="text-xs sm:text-sm text-[#5E5258]"
                style={{ fontFamily: `${activeBnFont.family}, system-ui, sans-serif` }}
              >
                {activeBnFont.sample}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <span
                data-preview-anim={buttonAnim}
                className="relative overflow-hidden h-11 px-6 rounded-full text-xs sm:text-sm font-bold inline-flex items-center justify-center shadow-md"
                style={previewBtnStyle}
              >
                <span className="relative z-10">Buy Now • এখনই কিনুন</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Rich Color Presets & Hex Code Color Manager */}
      <div className="bg-white rounded-3xl border border-[#EFE9EC] p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: theme.blushBg, color: theme.primaryDeep }}
            >
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-sans text-base font-bold text-[#1F1A1D]">
                Color Grading, Gradients & Custom Hex Codes
              </h3>
              <p className="text-xs text-[#7B6D74]">
                সুন্দর প্রিসেট বাছাই করুন অথবা নিজের ইচ্ছেমতো কালার কোড (#HEX) বসিয়ে ব্যাকগ্রাউন্ড ও বাটন সাজান।
              </p>
            </div>
          </div>
        </div>

        {/* 10 Curated Gradient Palettes */}
        <div>
          <p className="text-xs font-semibold text-[#5E5258] mb-2.5">Curated Palettes (One-Click)</p>
          <div className="flex flex-wrap gap-2">
            {THEME_PRESETS.map((preset) => {
              const isSelected =
                theme.primaryColor.toLowerCase() === preset.primaryColor.toLowerCase() &&
                theme.primaryDeep.toLowerCase() === preset.primaryDeep.toLowerCase();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`h-9 pl-2 pr-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-all ${
                    isSelected
                      ? 'border-[#1F1A1D] bg-[#FAFAFA] ring-2 ring-[#1F1A1D]/10'
                      : 'border-[#E5DCE0] bg-white hover:border-[#F472B6]'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full shadow-xs"
                    style={{
                      background: `linear-gradient(135deg, ${preset.primaryColor}, ${preset.primaryDeep})`,
                    }}
                  />
                  {preset.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Button Colors */}
        <div className="space-y-3 pt-2 border-t border-[#F3EDF0]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="font-sans text-sm font-bold text-[#1F1A1D]">
              Button Color & Gradient (বাটন কালার)
            </h4>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A4045] cursor-pointer">
              <input
                type="checkbox"
                checked={theme.gradientEnabled}
                onChange={(e) => setTheme((p) => ({ ...p, gradientEnabled: e.target.checked }))}
                className="w-4 h-4 accent-[#EC4899]"
              />
              Enable Button Gradient
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <ColorHexField
              label="Button Start Color"
              hint="Accent"
              value={theme.primaryColor}
              onChange={(hex) => setTheme((p) => ({ ...p, primaryColor: hex }))}
            />
            <ColorHexField
              label="Button End Color"
              hint="Deep"
              value={theme.primaryDeep}
              onChange={(hex) => setTheme((p) => ({ ...p, primaryDeep: hex }))}
            />
            <ColorHexField
              label="Button Text Color"
              hint="Label"
              value={buttonText}
              onChange={(hex) => setTheme((p) => ({ ...p, buttonTextColor: hex }))}
            />
          </div>
        </div>

        {/* Website Background Color & Gradient */}
        <div className="space-y-3 pt-4 border-t border-[#F3EDF0]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="font-sans text-sm font-bold text-[#1F1A1D]">
              Website Background Color & Gradient (ব্যাকগ্রাউন্ড কালার)
            </h4>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A4045] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(theme.pageBgGradient)}
                onChange={(e) => setTheme((p) => ({ ...p, pageBgGradient: e.target.checked }))}
                className="w-4 h-4 accent-[#EC4899]"
              />
              Enable Background Gradient
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <ColorHexField
              label="Background Start"
              value={pageBg}
              onChange={(hex) => setTheme((p) => ({ ...p, pageBg: hex }))}
            />
            <ColorHexField
              label="Background End"
              hint="Gradient"
              value={pageBgEnd}
              onChange={(hex) => setTheme((p) => ({ ...p, pageBgEnd: hex }))}
            />
            <ColorHexField
              label="Soft Accent Tint"
              hint="Badges"
              value={theme.softBg}
              onChange={(hex) => setTheme((p) => ({ ...p, softBg: hex }))}
            />
            <ColorHexField
              label="Blush Surface Tint"
              hint="Light BG"
              value={theme.blushBg}
              onChange={(hex) => setTheme((p) => ({ ...p, blushBg: hex }))}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-[#6E6067] mr-1">Gradient Angle:</span>
            {GRADIENT_ANGLES.map((deg) => (
              <button
                key={deg}
                type="button"
                onClick={() => setTheme((p) => ({ ...p, gradientAngle: deg }))}
                className={`h-8 px-3 rounded-full border text-xs font-semibold cursor-pointer transition-colors ${
                  angle === deg
                    ? 'border-[#1F1A1D] bg-[#1F1A1D] text-white'
                    : 'border-[#E5DCE0] bg-white text-[#4A4045] hover:border-[#EC4899]'
                }`}
              >
                {deg}°
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Button Animation Picker */}
      <div className="bg-white rounded-3xl border border-[#EFE9EC] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: theme.blushBg, color: theme.primaryDeep }}
          >
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-sans text-base font-bold text-[#1F1A1D]">
              Button & Buy Now Animations
            </h3>
            <p className="text-xs text-[#7B6D74]">
              Choose how Buy Now, Add to Cart, and Shop Now buttons animate across PC and mobile.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ANIMATION_OPTIONS.map((opt) => {
            const active = buttonAnim === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme((p) => ({ ...p, buttonAnimation: opt.id }))}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  active
                    ? 'border-[var(--color-rose-brand)] bg-[var(--color-rose-blush)] shadow-xs'
                    : 'border-[#EFE9EC] bg-[#FAFAFA] hover:border-[#F472B6]'
                }`}
              >
                <p className="text-sm font-bold text-[#1F1A1D]">{opt.label}</p>
                <p className="mt-1 text-xs text-[#6E6067] font-bn">{opt.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Independent Bengali Font & English Font Pairings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-[#EFE9EC] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: theme.blushBg, color: theme.primaryDeep }}
            >
              <Type className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-sans text-base font-bold text-[#1F1A1D]">
                Bengali Font (বাংলা ফন্ট)
              </h3>
              <p className="text-xs text-[#7B6D74]">
                ওয়েবসাইটের যেকোনো বাংলা লেখা এই সিলেক্ট করা ফন্টে দেখাবে।
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {BANGLA_FONT_OPTIONS.map((font) => {
              const selected = (theme.banglaFontId || 'noto-bengali') === font.id;
              return (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => setTheme((p) => ({ ...p, banglaFontId: font.id }))}
                  className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    selected
                      ? 'border-[var(--color-rose-brand)] bg-[var(--color-rose-blush)]'
                      : 'border-[#EFE9EC] bg-white hover:border-[#F472B6]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1F1A1D]">{font.label}</span>
                  </div>
                  <p
                    className="mt-1.5 text-[15px] font-semibold text-[#3B3136]"
                    style={{ fontFamily: `${font.family}, system-ui, sans-serif` }}
                  >
                    {font.sample}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#8A7B82]">{font.labelBn}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#EFE9EC] p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="font-sans text-base font-bold text-[#1F1A1D]">
              English Typography Pairing
            </h3>
            <p className="text-xs text-[#7B6D74]">
              Automatically blends cleanly with your selected Bengali font above.
            </p>
          </div>

          <div className="space-y-2.5">
            {FONT_PAIRINGS.map((pair) => (
              <button
                key={pair.id}
                type="button"
                onClick={() => setTheme((p) => ({ ...p, fontPairId: pair.id }))}
                className={`w-full text-left p-3.5 rounded-2xl border transition-colors cursor-pointer ${
                  theme.fontPairId === pair.id
                    ? 'border-[var(--color-rose-brand)] bg-[var(--color-rose-blush)]'
                    : 'border-[#EFE9EC] bg-white hover:border-[#F472B6]'
                }`}
              >
                <p
                  className="text-sm font-bold text-[#1F1A1D]"
                  style={{ fontFamily: `${pair.englishDisplay}, serif` }}
                >
                  {pair.label}
                </p>
                <p
                  className="mt-0.5 text-xs text-[#6E6067]"
                  style={{ fontFamily: `${pair.englishBody}, sans-serif` }}
                >
                  Modern fashion boutique experience for Bangladesh
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Top Navigation Menu Buttons Editor */}
      <div className="bg-white rounded-3xl border border-[#EFE9EC] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-sans text-base font-bold text-[#1F1A1D]">
              Top Navigation Menu Buttons ({navMenu.length}/12)
            </h3>
            <p className="text-xs text-[#7B6D74]">
              Edit EN/BN labels, links, order, visibility, or add/remove top bar buttons (Home, Women, Shop, Sale, My Orders, etc.).
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setNavMenu(DEFAULT_NAV_MENU)}
              className="h-9 px-3.5 rounded-full border border-[#E5DCE0] hover:border-[#EC4899] text-xs font-semibold text-[#4A4045] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
            <button
              type="button"
              onClick={addNavItem}
              disabled={navMenu.length >= 12}
              className="h-9 px-4 rounded-full border border-[#F472B6] bg-[#FDF2F8] hover:bg-[#FCE7F3] text-xs font-semibold text-[#BE185D] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" /> Add Button
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {navMenu.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[#EFE9EC] bg-[#FAFAFA]/60 p-3 grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] gap-2.5 items-center"
            >
              <input
                type="text"
                value={item.labelEn}
                onChange={(e) => updateNavItem(idx, { labelEn: e.target.value })}
                placeholder="English Label"
                className="h-10 px-3.5 rounded-xl border border-[#E5DCE0] bg-white text-sm focus:outline-none focus:border-[#EC4899]"
              />
              <input
                type="text"
                value={item.labelBn}
                onChange={(e) => updateNavItem(idx, { labelBn: e.target.value })}
                placeholder="বাংলা লেবেল"
                className="h-10 px-3.5 rounded-xl border border-[#E5DCE0] bg-white text-sm focus:outline-none focus:border-[#EC4899]"
              />
              <input
                type="text"
                value={item.to}
                onChange={(e) => updateNavItem(idx, { to: e.target.value })}
                placeholder="/shop"
                className="h-10 px-3.5 rounded-xl border border-[#E5DCE0] bg-white text-sm font-mono focus:outline-none focus:border-[#EC4899]"
              />
              <div className="flex items-center gap-1.5 justify-end">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveNavItem(idx, -1)}
                  className="w-9 h-9 rounded-xl border border-[#E5DCE0] bg-white hover:bg-[#FDF2F8] disabled:opacity-40 flex items-center justify-center cursor-pointer"
                  aria-label="Move up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === navMenu.length - 1}
                  onClick={() => moveNavItem(idx, 1)}
                  className="w-9 h-9 rounded-xl border border-[#E5DCE0] bg-white hover:bg-[#FDF2F8] disabled:opacity-40 flex items-center justify-center cursor-pointer"
                  aria-label="Move down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateNavItem(idx, { visible: !item.visible })}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer ${
                    item.visible
                      ? 'border-[#F472B6] bg-[#FDF2F8] text-[#DB2777]'
                      : 'border-[#E5DCE0] bg-white text-[#9E8F96]'
                  }`}
                  aria-label="Toggle visibility"
                >
                  {item.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => removeNavItem(idx)}
                  className="w-9 h-9 rounded-xl border border-[#E5DCE0] bg-white hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                  aria-label="Delete button"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Homepage Sections Visibility */}
      <div className="bg-white rounded-3xl border border-[#EFE9EC] p-5 sm:p-6 space-y-4">
        <h3 className="font-sans text-base font-bold text-[#1F1A1D]">
          Homepage Layout Sections
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {sectionLabels.map((sec) => {
            const on = theme.sectionVisibility[sec.key];
            return (
              <label
                key={sec.key}
                className={`flex items-center gap-2.5 p-3.5 rounded-2xl border text-xs font-semibold cursor-pointer transition-colors ${
                  on
                    ? 'border-[var(--color-rose-brand)] bg-[var(--color-rose-blush)] text-[var(--color-rose-deep)]'
                    : 'border-[#EFE9EC] bg-[#FAFAFA] text-[#7B6D74]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => toggleSection(sec.key)}
                  className="w-4 h-4 accent-[#EC4899]"
                />
                <span>{sec.label}</span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
};
