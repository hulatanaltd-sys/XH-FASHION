export type Language = 'en' | 'bn';

export interface ProductColor {
  name: string;
  hex?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number | null;
  discountPercent?: number;
  description: string;
  images: string[];
  sizes: string[];
  colors: ProductColor[];
  stock: number;
  featured: boolean;
  newArrival: boolean;
  onSale: boolean;
  createdAt?: number;
  updatedAt?: number;
}

export interface Category {
  id: string;
  name: string;
  nameBn?: string;
  slug: string;
  imageUrl?: string;
  order?: number;
  createdAt?: number;
}

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export type PaymentMethod = 'cod' | 'dbbl';

export interface DeliveryZone {
  id: string;
  label: string;
  charge: number;
  eta?: string;
}

export interface NavMenuItem {
  id: string;
  labelEn: string;
  labelBn: string;
  to: string;
  visible: boolean;
}

export interface SectionVisibility {
  hero: boolean;
  trustStrip: boolean;
  categories: boolean;
  newArrivals: boolean;
  promoBanner: boolean;
  featured: boolean;
  sale: boolean;
  craftStory: boolean;
}

export type ButtonAnimationStyle = 'shimmer' | 'pulse' | 'bounce' | 'none';

export interface ThemeConfig {
  primaryColor: string;
  primaryDeep: string;
  softBg: string;
  blushBg: string;
  pageBg?: string;
  pageBgEnd?: string;
  pageBgGradient?: boolean;
  gradientAngle?: number;
  buttonTextColor?: string;
  buttonAnimation?: ButtonAnimationStyle;
  gradientEnabled: boolean;
  fontPairId: string;
  banglaFontId?: string;
  sectionVisibility: SectionVisibility;
}

export type SpotlightPosition = 'bottom-left' | 'bottom-right' | 'center';

export interface SpotlightConfig {
  enabled: boolean;
  productIds: string[];
  initialDelaySec: number;
  repeatIntervalSec: number;
  maxShowsPerSession: number;
  badgeText: string;
  ctaText: string;
  position: SpotlightPosition;
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
}

export interface Order {
  id: string;
  orderCode: string;
  customerId?: string;
  customerName: string;
  phone: string;
  address: string;
  email?: string;
  deliveryArea: string;
  deliveryZoneLabel?: string;
  deliveryEta?: string;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  status: OrderStatus;
  note?: string;
  createdAt: number;
  updatedAt?: number;
}

export interface CustomerAccount {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  address?: string;
  passwordHash: string;
  createdAt: number;
}

export interface StoreSettings {
  deliveryChargeInsideDhaka: number;
  deliveryChargeOutsideDhaka: number;
  deliveryZones: DeliveryZone[];
  freeDeliveryThreshold: number;
  dbblAccountNumber: string;
  dbblAccountName: string;
  dbblBranchName: string;
  heroHeadline: string;
  heroHeadlineBn: string;
  heroSubheadline: string;
  heroSubheadlineBn: string;
  heroBannerUrl: string;
  promoTitle: string;
  promoTitleBn: string;
  promoSubtitle: string;
  promoSubtitleBn: string;
  promoBannerUrl: string;
  announcementText: string;
  announcementTextBn: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  facebookUrl: string;
  whatsappNumber: string;
  navMenu: NavMenuItem[];
  theme: ThemeConfig;
  spotlight: SpotlightConfig;
  adminPinHash?: string;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  image: string;
  price: number;
  oldPrice?: number | null;
  size: string;
  color: string;
  quantity: number;
  stock: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}
