import { Category, DeliveryZone, NavMenuItem, Product, ThemeConfig } from '../types';
import blushThreePieceImg from '../assets/images/prod_blush_threepiece_1798038151593.webp';
import roseSareeImg from '../assets/images/prod_rose_saree_1798038151067.webp';
import ivoryKurtiImg from '../assets/images/prod_ivory_kurti_1798038153030.webp';
import maroonFestiveImg from '../assets/images/prod_maroon_festive_1798038152938.webp';
import sageCoordImg from '../assets/images/prod_sage_coord_1798038154429.webp';
import pinkKaftanImg from '../assets/images/prod_pink_kaftan_1798038153376.webp';

export const PRODUCT_IMAGES = {
  blushThreePiece: blushThreePieceImg,
  roseSaree: roseSareeImg,
  ivoryKurti: ivoryKurtiImg,
  maroonFestive: maroonFestiveImg,
  sageCoord: sageCoordImg,
  pinkKaftan: pinkKaftanImg,
};

export const LEGACY_PRODUCT_IMAGE_MAP: Record<string, string> = {
  '/src/assets/images/prod_blush_threepiece_1798038151593.jpg': blushThreePieceImg,
  '/src/assets/images/prod_rose_saree_1798038151067.jpg': roseSareeImg,
  '/src/assets/images/prod_ivory_kurti_1798038153030.jpg': ivoryKurtiImg,
  '/src/assets/images/prod_maroon_festive_1798038152938.jpg': maroonFestiveImg,
  '/src/assets/images/prod_sage_coord_1798038154429.jpg': sageCoordImg,
  '/src/assets/images/prod_pink_kaftan_1798038153376.jpg': pinkKaftanImg,
};

export const DEFAULT_NAV_MENU: NavMenuItem[] = [
  { id: 'home', labelEn: 'Home', labelBn: 'হোম', to: '/', visible: true },
  { id: 'women', labelEn: 'Women', labelBn: 'ফিমেল', to: '/women', visible: true },
  { id: 'shop', labelEn: 'Shop', labelBn: 'শপ', to: '/shop', visible: true },
  { id: 'new', labelEn: 'New Arrivals', labelBn: 'নতুন কালেকশন', to: '/shop?filter=new', visible: true },
  { id: 'sale', labelEn: 'Sale', labelBn: 'অফার', to: '/shop?filter=sale', visible: true },
  { id: 'account', labelEn: 'My Orders', labelBn: 'আমার অর্ডার', to: '/account', visible: true },
];

export const DEFAULT_DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: 'dhaka',
    label: 'Inside Dhaka (ঢাকার ভেতরে)',
    charge: 90,
    eta: '1–2 days',
  },
  {
    id: 'outside',
    label: 'Outside Dhaka (ঢাকার বাইরে)',
    charge: 140,
    eta: '2–4 days',
  },
];

export const THEME_PRESETS: {
  id: string;
  name: string;
  primaryColor: string;
  primaryDeep: string;
  softBg: string;
  blushBg: string;
  pageBg: string;
  pageBgEnd: string;
  buttonTextColor: string;
}[] = [
  {
    id: 'rose-pink',
    name: 'Soft Rose Pink',
    primaryColor: '#EC4899',
    primaryDeep: '#DB2777',
    softBg: '#FCE7F3',
    blushBg: '#FDF2F8',
    pageBg: '#FAFAFA',
    pageBgEnd: '#FFF1F7',
    buttonTextColor: '#FFFFFF',
  },
  {
    id: 'sunset-coral',
    name: 'Sunset Coral',
    primaryColor: '#FB7185',
    primaryDeep: '#E11D48',
    softBg: '#FFE4E6',
    blushBg: '#FFF1F2',
    pageBg: '#FFFDFB',
    pageBgEnd: '#FFF1F2',
    buttonTextColor: '#FFFFFF',
  },
  {
    id: 'berry-magenta',
    name: 'Berry Magenta',
    primaryColor: '#F43F8E',
    primaryDeep: '#BE185D',
    softBg: '#FCE7F3',
    blushBg: '#FDF2F8',
    pageBg: '#FCFAFC',
    pageBgEnd: '#FCEAF4',
    buttonTextColor: '#FFFFFF',
  },
  {
    id: 'royal-plum',
    name: 'Royal Plum',
    primaryColor: '#A855F7',
    primaryDeep: '#7E22CE',
    softBg: '#F3E8FF',
    blushBg: '#FAF5FF',
    pageBg: '#FCFAFF',
    pageBgEnd: '#F3E8FF',
    buttonTextColor: '#FFFFFF',
  },
  {
    id: 'lavender-silk',
    name: 'Lavender Silk',
    primaryColor: '#8B5CF6',
    primaryDeep: '#EC4899',
    softBg: '#F3E8FF',
    blushBg: '#FDF2F8',
    pageBg: '#FAF8FF',
    pageBgEnd: '#FFF0F6',
    buttonTextColor: '#FFFFFF',
  },
  {
    id: 'emerald-atelier',
    name: 'Emerald Atelier',
    primaryColor: '#10B981',
    primaryDeep: '#047857',
    softBg: '#D1FAE5',
    blushBg: '#ECFDF5',
    pageBg: '#F9FCFB',
    pageBgEnd: '#E8FAF3',
    buttonTextColor: '#FFFFFF',
  },
  {
    id: 'ocean-breeze',
    name: 'Ocean Breeze',
    primaryColor: '#06B6D4',
    primaryDeep: '#2563EB',
    softBg: '#CFFAFE',
    blushBg: '#ECFEFF',
    pageBg: '#F8FCFF',
    pageBgEnd: '#E6F4FF',
    buttonTextColor: '#FFFFFF',
  },
  {
    id: 'champagne-gold',
    name: 'Warm Gold',
    primaryColor: '#F59E0B',
    primaryDeep: '#B45309',
    softBg: '#FEF3C7',
    blushBg: '#FFFBEB',
    pageBg: '#FFFEFA',
    pageBgEnd: '#FEF4DC',
    buttonTextColor: '#FFFFFF',
  },
  {
    id: 'peach-blossom',
    name: 'Peach Blossom',
    primaryColor: '#FB923C',
    primaryDeep: '#EC4899',
    softBg: '#FFEDD5',
    blushBg: '#FFF7ED',
    pageBg: '#FFFBF7',
    pageBgEnd: '#FFF0F5',
    buttonTextColor: '#FFFFFF',
  },
  {
    id: 'velvet-charcoal',
    name: 'Velvet Luxe',
    primaryColor: '#3F373B',
    primaryDeep: '#181416',
    softBg: '#EFE9EC',
    blushBg: '#F7F4F6',
    pageBg: '#FAFAFA',
    pageBgEnd: '#F2EDF0',
    buttonTextColor: '#FFFFFF',
  },
];

export const BANGLA_FONT_OPTIONS: {
  id: string;
  label: string;
  labelBn: string;
  family: string;
  sample: string;
}[] = [
  {
    id: 'noto-bengali',
    label: 'Noto Sans Bengali',
    labelBn: 'আধুনিক ও পরিষ্কার (Default)',
    family: '"Noto Sans Bengali"',
    sample: 'এক্সএইচ ফ্যাশন — আপনার পছন্দের পোশাক',
  },
  {
    id: 'hind-siliguri',
    label: 'Hind Siliguri',
    labelBn: 'মিনিমাল ও শার্প (Popular)',
    family: '"Hind Siliguri"',
    sample: 'এক্সএইচ ফ্যাশন — আপনার পছন্দের পোশাক',
  },
  {
    id: 'tiro-bangla',
    label: 'Tiro Bangla',
    labelBn: 'ক্লাসিক এডিটোরিয়াল সেরিফ',
    family: '"Tiro Bangla"',
    sample: 'এক্সএইচ ফ্যাশন — আপনার পছন্দের পোশাক',
  },
  {
    id: 'anek-bangla',
    label: 'Anek Bangla',
    labelBn: 'ট্রেন্ডি ও স্টাইলিশ',
    family: '"Anek Bangla"',
    sample: 'এক্সএইচ ফ্যাশন — আপনার পছন্দের পোশাক',
  },
  {
    id: 'baloo-da-2',
    label: 'Baloo Da 2',
    labelBn: 'রাউন্ডেড ও ফ্রেন্ডলি',
    family: '"Baloo Da 2"',
    sample: 'এক্সএইচ ফ্যাশন — আপনার পছন্দের পোশাক',
  },
  {
    id: 'mina',
    label: 'Mina',
    labelBn: 'সিম্পল ও ক্লিন',
    family: '"Mina"',
    sample: 'এক্সএইচ ফ্যাশন — আপনার পছন্দের পোশাক',
  },
];

export const FONT_PAIRINGS: {
  id: string;
  label: string;
  englishDisplay: string;
  englishBody: string;
  display: string;
  body: string;
}[] = [
  {
    id: 'cormorant-jakarta',
    label: 'Cormorant Garamond + Plus Jakarta Sans (Editorial)',
    englishDisplay: '"Cormorant Garamond"',
    englishBody: '"Plus Jakarta Sans"',
    display: '"Cormorant Garamond", "Noto Sans Bengali", Georgia, serif',
    body: '"Plus Jakarta Sans", "Noto Sans Bengali", system-ui, sans-serif',
  },
  {
    id: 'playfair-dm',
    label: 'Playfair Display + DM Sans (Luxury Boutique)',
    englishDisplay: '"Playfair Display"',
    englishBody: '"DM Sans"',
    display: '"Playfair Display", "Noto Sans Bengali", Georgia, serif',
    body: '"DM Sans", "Noto Sans Bengali", system-ui, sans-serif',
  },
  {
    id: 'outfit-manrope',
    label: 'Outfit + Manrope (Modern Minimal)',
    englishDisplay: '"Outfit"',
    englishBody: '"Manrope"',
    display: '"Outfit", "Noto Sans Bengali", system-ui, sans-serif',
    body: '"Manrope", "Noto Sans Bengali", system-ui, sans-serif',
  },
  {
    id: 'fraunces-jakarta',
    label: 'Fraunces + Plus Jakarta Sans (Warm Artisan)',
    englishDisplay: '"Fraunces"',
    englishBody: '"Plus Jakarta Sans"',
    display: '"Fraunces", "Noto Sans Bengali", Georgia, serif',
    body: '"Plus Jakarta Sans", "Noto Sans Bengali", system-ui, sans-serif',
  },
];

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  primaryColor: '#EC4899',
  primaryDeep: '#DB2777',
  softBg: '#FCE7F3',
  blushBg: '#FDF2F8',
  pageBg: '#FAFAFA',
  pageBgEnd: '#FFF1F7',
  pageBgGradient: false,
  gradientAngle: 135,
  buttonTextColor: '#FFFFFF',
  buttonAnimation: 'shimmer',
  gradientEnabled: true,
  fontPairId: 'cormorant-jakarta',
  banglaFontId: 'noto-bengali',
  sectionVisibility: {
    hero: true,
    trustStrip: true,
    categories: true,
    newArrivals: true,
    promoBanner: true,
    featured: true,
    sale: true,
    craftStory: true,
  },
};

export const STARTER_CATEGORIES: Category[] = [
  {
    id: 'cat-threepiece',
    name: 'Three-Piece',
    nameBn: 'থ্রি-পিস',
    slug: 'three-piece',
    imageUrl: PRODUCT_IMAGES.blushThreePiece,
    order: 0,
  },
  {
    id: 'cat-sarees',
    name: 'Sarees',
    nameBn: 'শাড়ি',
    slug: 'sarees',
    imageUrl: PRODUCT_IMAGES.roseSaree,
    order: 1,
  },
  {
    id: 'cat-kurtis',
    name: 'Kurtis',
    nameBn: 'কুর্তি',
    slug: 'kurtis',
    imageUrl: PRODUCT_IMAGES.ivoryKurti,
    order: 2,
  },
  {
    id: 'cat-festive',
    name: 'Festive Wear',
    nameBn: 'উৎসবের পোশাক',
    slug: 'festive-wear',
    imageUrl: PRODUCT_IMAGES.maroonFestive,
    order: 3,
  },
  {
    id: 'cat-coords',
    name: 'Co-ords',
    nameBn: 'কো-অর্ড সেট',
    slug: 'co-ords',
    imageUrl: PRODUCT_IMAGES.sageCoord,
    order: 4,
  },
  {
    id: 'cat-modest',
    name: 'Kaftan & Modest',
    nameBn: 'কাফতান ও মডেস্ট',
    slug: 'kaftan-modest',
    imageUrl: PRODUCT_IMAGES.pinkKaftan,
    order: 5,
  },
];

export const STARTER_PRODUCTS: Product[] = [
  {
    id: 'xh-blush-threepiece',
    name: 'Blush Rose Embroidered Three-Piece',
    category: 'Three-Piece',
    price: 2450,
    oldPrice: 2950,
    discountPercent: 17,
    description:
      'Breathable premium lawn cotton kameez adorned with delicate floral thread embroidery, paired with soft matching trousers and a sheer embroidered organza dupatta. Ideal for daytime gatherings and festive occasions.',
    images: [PRODUCT_IMAGES.blushThreePiece],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Blush Pink', hex: '#F472B6' },
      { name: 'Ivory', hex: '#FAF8F5' },
    ],
    stock: 18,
    featured: true,
    newArrival: true,
    onSale: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
  },
  {
    id: 'xh-dusty-rose-saree',
    name: 'Dusty Rose Silk Jamdani Saree',
    category: 'Sarees',
    price: 4250,
    oldPrice: 4900,
    discountPercent: 13,
    description:
      'Gracefully draped dusty rose woven silk jamdani saree finished with an antique pale-gold zari border and matching unstitched blouse piece. Lightweight, luminous, and crafted for timeless elegance.',
    images: [PRODUCT_IMAGES.roseSaree],
    sizes: ['Free Size'],
    colors: [
      { name: 'Rose', hex: '#D6899A' },
      { name: 'Champagne', hex: '#E6D3B3' },
    ],
    stock: 9,
    featured: true,
    newArrival: true,
    onSale: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 5,
  },
  {
    id: 'xh-ivory-floral-kurti',
    name: 'Ivory Pink Block-Print Cotton Kurti',
    category: 'Kurtis',
    price: 1450,
    oldPrice: 1750,
    discountPercent: 17,
    description:
      'Soft combed cotton everyday kurti featuring hand-inspired rose floral block prints and pearl neckline buttons. Tailored for relaxed Bangladeshi summer comfort.',
    images: [PRODUCT_IMAGES.ivoryKurti],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Ivory', hex: '#FAF8F5' },
      { name: 'Blush Pink', hex: '#F472B6' },
    ],
    stock: 26,
    featured: false,
    newArrival: true,
    onSale: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 10,
  },
  {
    id: 'xh-berry-festive-anarkali',
    name: 'Berry Rose Festive Anarkali Gown',
    category: 'Festive Wear',
    price: 4850,
    oldPrice: 5600,
    discountPercent: 13,
    description:
      'Statement floor-length berry-rose anarkali enriched with subtle antique zari border detailing and a flowing georgette dupatta. Designed to turn heads at weddings and Eid celebrations.',
    images: [PRODUCT_IMAGES.maroonFestive],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Deep Rose', hex: '#9E3450' },
      { name: 'Maroon', hex: '#7F1D1D' },
    ],
    stock: 7,
    featured: true,
    newArrival: false,
    onSale: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 18,
  },
  {
    id: 'xh-sage-linen-coord',
    name: 'Pastel Sage Piped Linen Co-ord Set',
    category: 'Co-ords',
    price: 2150,
    oldPrice: null,
    discountPercent: 0,
    description:
      'Effortlessly chic two-piece linen co-ord set featuring delicate blush-pink piping along the collar, cuffs, and wide-leg trousers. Soft, breathable, and easy to dress up or down.',
    images: [PRODUCT_IMAGES.sageCoord],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Sage', hex: '#B4C4AE' },
      { name: 'Blush Pink', hex: '#F472B6' },
    ],
    stock: 15,
    featured: true,
    newArrival: true,
    onSale: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
  },
  {
    id: 'xh-mauve-chiffon-kaftan',
    name: 'Mauve Pearl-Trim Chiffon Kaftan',
    category: 'Kaftan & Modest',
    price: 2890,
    oldPrice: 3400,
    discountPercent: 15,
    description:
      'Flowy modest chiffon kaftan in muted mauve-pink with delicate tonal beaded trim on the mandarin collar and sleeves. Includes a full inner lining for confident comfort.',
    images: [PRODUCT_IMAGES.pinkKaftan],
    sizes: ['Free Size', 'M', 'L', 'XL'],
    colors: [
      { name: 'Lavender', hex: '#C793A5' },
      { name: 'Charcoal', hex: '#27272A' },
    ],
    stock: 12,
    featured: false,
    newArrival: true,
    onSale: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 30,
  },
];
