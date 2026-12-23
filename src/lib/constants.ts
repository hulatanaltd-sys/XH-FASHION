import { OrderStatus, StoreSettings } from '../types';
import {
  DEFAULT_DELIVERY_ZONES,
  DEFAULT_NAV_MENU,
  DEFAULT_THEME_CONFIG,
  STARTER_PRODUCTS,
} from './starterData';
import heroBannerImg from '../assets/images/xh_hero_banner_1798037636784.webp';
import promoBannerImg from '../assets/images/xh_promo_banner_1798037636997.webp';
import editorialCraftImg from '../assets/images/xh_editorial_craft_1798037638849.webp';
import fabricFallbackImg from '../assets/images/xh_brand_fabric_fallback_1798037638399.webp';

export const BRAND_ASSETS = {
  heroBanner: heroBannerImg,
  promoBanner: promoBannerImg,
  editorialCraft: editorialCraftImg,
  fabricFallback: fabricFallbackImg,
};

export const LEGACY_BRAND_IMAGE_MAP: Record<string, string> = {
  '/src/assets/images/xh_hero_banner_1798037636784.jpg': heroBannerImg,
  '/src/assets/images/xh_promo_banner_1798037636997.jpg': promoBannerImg,
  '/src/assets/images/xh_editorial_craft_1798037638849.jpg': editorialCraftImg,
  '/src/assets/images/xh_brand_fabric_fallback_1798037638399.jpg': fabricFallbackImg,
};

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  deliveryChargeInsideDhaka: 90,
  deliveryChargeOutsideDhaka: 140,
  deliveryZones: DEFAULT_DELIVERY_ZONES,
  freeDeliveryThreshold: 3000,
  dbblAccountNumber: '1477348995633',
  dbblAccountName: 'XH Fashion',
  dbblBranchName: 'Dutch-Bangla Bank PLC',
  heroHeadline: 'Grace in every drape, style made for you.',
  heroHeadlineBn: 'প্রতিটি পোশাকে আভিজাত্য, আপনার জন্য তৈরি স্টাইল।',
  heroSubheadline:
    'Contemporary fashion curated for Bangladesh — soft fabrics, timeless silhouettes, delivered right to your door.',
  heroSubheadlineBn:
    'বাংলাদেশের জন্য বাছাইকৃত আধুনিক ফ্যাশন — আরামদায়ক কাপড়, নিখুঁত ডিজাইন, সরাসরি আপনার দরজায়।',
  heroBannerUrl: '',
  promoTitle: 'Celebrate Elegance This Season',
  promoTitleBn: 'এই মৌসুমে উদযাপন করুন আপনার স্টাইল',
  promoSubtitle:
    'Discover refined everyday pieces and festive collections with Cash on Delivery nationwide.',
  promoSubtitleBn:
    'সারাদেশে ক্যাশ অন ডেলিভারি সুবিধায় দেখুন আমাদের উৎসব ও দৈনন্দিন কালেকশন।',
  promoBannerUrl: '',
  announcementText:
    'ELEVATE YOUR STYLE · Nationwide Delivery Across Bangladesh · Cash on Delivery Available',
  announcementTextBn:
    'সারা বাংলাদেশে দ্রুত ডেলিভারি · ক্যাশ অন ডেলিভারি ও DBBL সুবিধা',
  contactPhone: '01700000000',
  contactEmail: 'support@xhfashion.com',
  contactAddress: 'Dhaka, Bangladesh',
  facebookUrl: '',
  whatsappNumber: '',
  navMenu: DEFAULT_NAV_MENU,
  theme: DEFAULT_THEME_CONFIG,
  spotlight: {
    enabled: true,
    productIds: [STARTER_PRODUCTS[0].id, STARTER_PRODUCTS[1].id, STARTER_PRODUCTS[3].id],
    initialDelaySec: 8,
    repeatIntervalSec: 45,
    maxShowsPerSession: 4,
    badgeText: 'Hot Pick',
    ctaText: 'Shop Now',
    position: 'bottom-left',
  },
};

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Processing: 'bg-sky-50 text-sky-800 border-sky-200',
  Shipped: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
};

export const SIZE_PRESETS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];

export const COLOR_PRESETS: { name: string; hex: string }[] = [
  { name: 'Blush Pink', hex: '#F472B6' },
  { name: 'Rose', hex: '#EC4899' },
  { name: 'Deep Rose', hex: '#BE185D' },
  { name: 'Ivory', hex: '#FAF8F5' },
  { name: 'Charcoal', hex: '#27272A' },
  { name: 'Black', hex: '#111827' },
  { name: 'Maroon', hex: '#7F1D1D' },
  { name: 'Sage', hex: '#84A98C' },
  { name: 'Sky Blue', hex: '#7DD3FC' },
  { name: 'Navy', hex: '#1E3A5F' },
  { name: 'Champagne', hex: '#E6D3B3' },
  { name: 'Lavender', hex: '#C4B5FD' },
];
