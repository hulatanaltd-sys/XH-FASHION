import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_STORE_SETTINGS, LEGACY_BRAND_IMAGE_MAP } from '../lib/constants';
import {
  BANGLA_FONT_OPTIONS,
  DEFAULT_DELIVERY_ZONES,
  DEFAULT_NAV_MENU,
  DEFAULT_THEME_CONFIG,
  FONT_PAIRINGS,
  LEGACY_PRODUCT_IMAGE_MAP,
  STARTER_CATEGORIES,
  STARTER_PRODUCTS,
} from '../lib/starterData';
import { computeDiscountPercent } from '../lib/format';
import { hashCustomerSecret, verifyAdminPin } from '../lib/security';
import {
  CartItem,
  Category,
  CustomerAccount,
  Language,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
  ToastMessage,
} from '../types';

const CART_STORAGE_KEY = 'xh_fashion_cart_v1';
const WISHLIST_STORAGE_KEY = 'xh_fashion_wishlist_v1';
const LANG_STORAGE_KEY = 'xh_fashion_lang_v1';
const PRODUCTS_KEY = 'xh_fashion_products_v2';
const CATEGORIES_KEY = 'xh_fashion_categories_v2';
const SETTINGS_KEY = 'xh_fashion_settings_v2';
const ORDERS_KEY = 'xh_fashion_orders_v2';
const CUSTOMERS_KEY = 'xh_fashion_customers_v2';
const CURRENT_CUSTOMER_KEY = 'xh_fashion_current_customer_v2';
const ADMIN_SESSION_KEY = 'xh_fashion_panel_unlocked';

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  settings: StoreSettings;
  orders: Order[];
  customers: CustomerAccount[];
  currentCustomer: CustomerAccount | null;
  catalogLoading: boolean;
  catalogError: string | null;
  cloudSynced: boolean;
  refreshCatalog: () => Promise<void>;

  // Admin PIN lock
  adminUnlocked: boolean;
  unlockAdmin: (pin: string) => Promise<boolean>;
  lockAdmin: () => void;

  // Store CRUD
  saveProduct: (product: Omit<Product, 'id'> & { id?: string }) => Promise<Product>;
  deleteProduct: (id: string) => Promise<void>;
  saveCategory: (category: Omit<Category, 'id'> & { id?: string }) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;
  saveSettings: (next: Partial<StoreSettings>) => Promise<void>;

  // Orders CRUD
  placeOrder: (order: Omit<Order, 'id'>) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;

  // Customer Accounts
  registerCustomer: (data: {
    fullName: string;
    phone: string;
    password: string;
    email?: string;
    address?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  loginCustomer: (phone: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutCustomer: () => void;
  updateCustomerProfile: (updates: { fullName?: string; email?: string; address?: string }) => void;

  // Cart & Wishlist
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'key'>, openDrawer?: boolean) => void;
  updateCartQty: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;

  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  language: Language;
  setLanguage: (lang: Language) => void;

  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  // Manual Spotlight preview trigger
  spotlightTrigger: number;
  triggerSpotlightPreview: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function mergeSettings(raw?: Partial<StoreSettings> | null): StoreSettings {
  if (!raw) return DEFAULT_STORE_SETTINGS;
  return {
    ...DEFAULT_STORE_SETTINGS,
    ...raw,
    dbblAccountNumber: raw.dbblAccountNumber || DEFAULT_STORE_SETTINGS.dbblAccountNumber,
    dbblAccountName: raw.dbblAccountName || DEFAULT_STORE_SETTINGS.dbblAccountName,
    deliveryZones:
      Array.isArray(raw.deliveryZones) && raw.deliveryZones.length > 0
        ? raw.deliveryZones
        : DEFAULT_DELIVERY_ZONES,
    navMenu:
      Array.isArray(raw.navMenu) && raw.navMenu.length > 0
        ? raw.navMenu
        : DEFAULT_NAV_MENU,
    theme: {
      ...DEFAULT_THEME_CONFIG,
      ...(raw.theme || {}),
      sectionVisibility: {
        ...DEFAULT_THEME_CONFIG.sectionVisibility,
        ...(raw.theme?.sectionVisibility || {}),
      },
    },
    spotlight: {
      ...DEFAULT_STORE_SETTINGS.spotlight,
      ...(raw.spotlight || {}),
    },
  };
}

let cloudPromise: Promise<{
  db: typeof import('../firebase').db;
  fs: typeof import('firebase/firestore');
}> | null = null;

function getCloud() {
  if (!cloudPromise) {
    cloudPromise = Promise.all([import('../firebase'), import('firebase/firestore')]).then(
      ([fb, fs]) => ({ db: fb.db, fs })
    );
  }
  return cloudPromise;
}

function upgradeImageUrl(url?: string): string {
  if (!url) return '';
  return LEGACY_PRODUCT_IMAGE_MAP[url] || LEGACY_BRAND_IMAGE_MAP[url] || url;
}

const FONT_URL_MAP: Record<string, string> = {
  'playfair-dm': 'Playfair+Display:wght@600;700&family=DM+Sans:wght@400;500;600;700',
  'outfit-manrope': 'Outfit:wght@500;600;700&family=Manrope:wght@400;500;600;700',
  'fraunces-jakarta': 'Fraunces:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700',
  'hind-siliguri': 'Hind+Siliguri:wght@400;500;600;700',
  'tiro-bangla': 'Tiro+Bangla:ital@0;1',
  'anek-bangla': 'Anek+Bangla:wght@400;500;600;700',
  'baloo-da-2': 'Baloo+Da+2:wght@400;500;600;700',
  mina: 'Mina:wght@400;700',
};

function ensureGoogleFontLoaded(id: string) {
  const family = FONT_URL_MAP[id];
  if (!family || typeof document === 'undefined') return;
  const linkId = `xh-font-${id}`;
  if (document.getElementById(linkId)) return;
  const link = document.createElement('link');
  link.id = linkId;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${family}&display=swap`;
  document.head.appendChild(link);
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = readStorage<Product[] | null>(PRODUCTS_KEY, null);
    if (Array.isArray(saved)) {
      return saved.map((p) => ({
        ...p,
        images: Array.isArray(p.images) ? p.images.map(upgradeImageUrl) : [],
      }));
    }
    writeStorage(PRODUCTS_KEY, STARTER_PRODUCTS);
    return STARTER_PRODUCTS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = readStorage<Category[] | null>(CATEGORIES_KEY, null);
    if (Array.isArray(saved)) {
      return saved.map((c) => ({ ...c, imageUrl: upgradeImageUrl(c.imageUrl) }));
    }
    writeStorage(CATEGORIES_KEY, STARTER_CATEGORIES);
    return STARTER_CATEGORIES;
  });

  const [settings, setSettings] = useState<StoreSettings>(() => {
    const merged = mergeSettings(readStorage<Partial<StoreSettings> | null>(SETTINGS_KEY, null));
    return {
      ...merged,
      heroBannerUrl: upgradeImageUrl(merged.heroBannerUrl),
      promoBannerUrl: upgradeImageUrl(merged.promoBannerUrl),
    };
  });

  const [orders, setOrders] = useState<Order[]>(() => readStorage<Order[]>(ORDERS_KEY, []));
  const [customers, setCustomers] = useState<CustomerAccount[]>(() =>
    readStorage<CustomerAccount[]>(CUSTOMERS_KEY, [])
  );
  const [currentCustomerId, setCurrentCustomerId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(CURRENT_CUSTOMER_KEY);
    } catch {
      return null;
    }
  });

  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [cloudSynced, setCloudSynced] = useState(false);

  const [adminUnlocked, setAdminUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(CART_STORAGE_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage<string[]>(WISHLIST_STORAGE_KEY, [])
  );
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY) === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [spotlightTrigger, setSpotlightTrigger] = useState(0);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Apply live Theme, Background Gradient, Bengali/English Fonts & Animation style to :root
  useEffect(() => {
    const root = document.documentElement;
    const t = settings.theme || DEFAULT_THEME_CONFIG;
    const angle = typeof t.gradientAngle === 'number' ? t.gradientAngle : 135;
    const pageStart = t.pageBg || '#FAFAFA';
    const pageEnd = t.pageBgEnd || t.blushBg || '#FFF1F7';
    const hexToRgba = (hex: string, alpha: number) => {
      const clean = hex.replace('#', '');
      const full =
        clean.length === 3
          ? clean
              .split('')
              .map((c) => c + c)
              .join('')
          : clean;
      if (!/^[0-9a-fA-F]{6}$/.test(full)) return `rgba(219, 39, 119, ${alpha})`;
      const r = parseInt(full.slice(0, 2), 16);
      const g = parseInt(full.slice(2, 4), 16);
      const b = parseInt(full.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    root.style.setProperty('--color-rose-brand', t.primaryColor);
    root.style.setProperty('--color-rose-deep', t.primaryDeep);
    root.style.setProperty('--color-rose-soft', t.softBg);
    root.style.setProperty('--color-rose-blush', t.blushBg);
    root.style.setProperty(
      '--page-bg',
      t.pageBgGradient
        ? `linear-gradient(${angle}deg, ${pageStart} 0%, ${pageEnd} 100%)`
        : pageStart
    );
    root.style.setProperty(
      '--btn-bg',
      t.gradientEnabled
        ? `linear-gradient(${angle}deg, ${t.primaryColor} 0%, ${t.primaryDeep} 100%)`
        : t.primaryDeep
    );
    root.style.setProperty('--btn-text', t.buttonTextColor || '#FFFFFF');
    root.style.setProperty('--btn-shadow', hexToRgba(t.primaryDeep, 0.36));
    root.setAttribute('data-btn-anim', t.buttonAnimation || 'shimmer');

    const pair = FONT_PAIRINGS.find((p) => p.id === t.fontPairId) || FONT_PAIRINGS[0];
    const bnFont =
      BANGLA_FONT_OPTIONS.find((f) => f.id === t.banglaFontId) || BANGLA_FONT_OPTIONS[0];
    ensureGoogleFontLoaded(pair.id);
    ensureGoogleFontLoaded(bnFont.id);
    root.style.setProperty('--font-bangla', bnFont.family);
    root.style.setProperty(
      '--font-display',
      `${pair.englishDisplay}, ${bnFont.family}, Georgia, serif`
    );
    root.style.setProperty(
      '--font-sans',
      `${pair.englishBody}, ${bnFont.family}, system-ui, -apple-system, sans-serif`
    );
  }, [settings.theme]);

  // Persist local collections
  useEffect(() => writeStorage(PRODUCTS_KEY, products), [products]);
  useEffect(() => writeStorage(CATEGORIES_KEY, categories), [categories]);
  useEffect(() => writeStorage(SETTINGS_KEY, settings), [settings]);
  useEffect(() => writeStorage(ORDERS_KEY, orders), [orders]);
  useEffect(() => writeStorage(CUSTOMERS_KEY, customers), [customers]);
  useEffect(() => writeStorage(CART_STORAGE_KEY, cart), [cart]);
  useEffect(() => writeStorage(WISHLIST_STORAGE_KEY, wishlist), [wishlist]);

  useEffect(() => {
    try {
      if (currentCustomerId) localStorage.setItem(CURRENT_CUSTOMER_KEY, currentCustomerId);
      else localStorage.removeItem(CURRENT_CUSTOMER_KEY);
    } catch {
      // ignore
    }
  }, [currentCustomerId]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, []);

  // Optional background sync with Firestore when available (fast timeout, never blocks UI)
  const refreshCatalog = useCallback(async () => {
    setCatalogError(null);
    const withTimeout = <T,>(promise: Promise<T>, ms = 3500): Promise<T> =>
      new Promise((resolve, reject) => {
        const timer = window.setTimeout(() => reject(new Error('timeout')), ms);
        promise.then(
          (val) => {
            window.clearTimeout(timer);
            resolve(val);
          },
          (err) => {
            window.clearTimeout(timer);
            reject(err);
          }
        );
      });

    try {
      const { db, fs } = await withTimeout(getCloud(), 3500);
      const [productsRes, categoriesRes, settingsRes] = await Promise.allSettled([
        withTimeout(
          fs.getDocs(
            fs.query(fs.collection(db, 'products'), fs.orderBy('createdAt', 'desc'), fs.limit(120))
          )
        ),
        withTimeout(
          fs.getDocs(
            fs.query(fs.collection(db, 'categories'), fs.orderBy('order', 'asc'), fs.limit(50))
          )
        ),
        withTimeout(fs.getDoc(fs.doc(db, 'settings', 'store'))),
      ]);

      let anyOk = false;

      if (productsRes.status === 'fulfilled') {
        anyOk = true;
        if (!productsRes.value.empty) {
          const loaded: Product[] = productsRes.value.docs.map((docSnap) => {
            const d = docSnap.data();
            const price = Number(d.price) || 0;
            const oldPrice = d.oldPrice != null && Number(d.oldPrice) > 0 ? Number(d.oldPrice) : null;
            return {
              id: docSnap.id,
              name: String(d.name ?? ''),
              category: String(d.category ?? ''),
              price,
              oldPrice,
              discountPercent:
                typeof d.discountPercent === 'number' && d.discountPercent > 0
                  ? d.discountPercent
                  : computeDiscountPercent(price, oldPrice),
              description: String(d.description ?? ''),
              images: Array.isArray(d.images) ? d.images.map(String).filter(Boolean) : [],
              sizes: Array.isArray(d.sizes) ? d.sizes.map(String).filter(Boolean) : [],
              colors: Array.isArray(d.colors) ? d.colors : [],
              stock: Math.max(0, Number(d.stock) || 0),
              featured: Boolean(d.featured),
              newArrival: Boolean(d.newArrival),
              onSale: Boolean(d.onSale),
              createdAt: typeof d.createdAt === 'number' ? d.createdAt : Date.now(),
              updatedAt: typeof d.updatedAt === 'number' ? d.updatedAt : undefined,
            };
          });
          setProducts(loaded);
        }
      }

      if (categoriesRes.status === 'fulfilled') {
        anyOk = true;
        if (!categoriesRes.value.empty) {
          setCategories(
            categoriesRes.value.docs.map((docSnap) => {
              const d = docSnap.data();
              return {
                id: docSnap.id,
                name: String(d.name ?? ''),
                nameBn: d.nameBn ? String(d.nameBn) : '',
                slug: String(d.slug ?? docSnap.id),
                imageUrl: d.imageUrl ? String(d.imageUrl) : '',
                order: typeof d.order === 'number' ? d.order : 0,
              };
            })
          );
        }
      }

      if (settingsRes.status === 'fulfilled' && settingsRes.value.exists()) {
        anyOk = true;
        setSettings(mergeSettings(settingsRes.value.data() as Partial<StoreSettings>));
      }

      setCloudSynced(anyOk);
    } catch {
      setCloudSynced(false);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshCatalog();
    }, 450);
    return () => window.clearTimeout(timer);
  }, [refreshCatalog]);

  // Admin PIN lock / unlock
  const unlockAdmin = useCallback(
    async (pin: string): Promise<boolean> => {
      const ok = await verifyAdminPin(pin, settings.adminPinHash);
      if (ok) {
        setAdminUnlocked(true);
        try {
          sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
        } catch {
          // ignore
        }
      }
      return ok;
    },
    [settings.adminPinHash]
  );

  const lockAdmin = useCallback(() => {
    setAdminUnlocked(false);
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  // Store CRUD — 100% instant local state + localStorage, non-blocking background Firestore sync
  const saveProduct = useCallback(
    async (input: Omit<Product, 'id'> & { id?: string }): Promise<Product> => {
      const id = input.id || `xh-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const record: Product = {
        ...input,
        id,
        createdAt: input.createdAt || Date.now(),
        updatedAt: Date.now(),
      };
      setProducts((prev) => {
        const idx = prev.findIndex((p) => p.id === id);
        let next: Product[];
        if (idx >= 0) {
          next = [...prev];
          next[idx] = record;
        } else {
          next = [record, ...prev];
        }
        writeStorage(PRODUCTS_KEY, next);
        return next;
      });
      void getCloud()
        .then(({ db, fs }) => fs.setDoc(fs.doc(db, 'products', id), record, { merge: true }))
        .catch(() => {});
      return record;
    },
    []
  );

  const deleteProduct = useCallback(async (id: string) => {
    setProducts((prev) => {
      const next = prev.filter((p) => p.id !== id);
      writeStorage(PRODUCTS_KEY, next);
      return next;
    });
    setCart((prev) => {
      const next = prev.filter((item) => item.productId !== id);
      writeStorage(CART_STORAGE_KEY, next);
      return next;
    });
    setWishlist((prev) => {
      const next = prev.filter((pid) => pid !== id);
      writeStorage(WISHLIST_STORAGE_KEY, next);
      return next;
    });
    setSettings((prev) => {
      if (!prev.spotlight?.productIds?.includes(id)) return prev;
      const next = {
        ...prev,
        spotlight: {
          ...prev.spotlight,
          productIds: prev.spotlight.productIds.filter((pid) => pid !== id),
        },
      };
      writeStorage(SETTINGS_KEY, next);
      return next;
    });
    void getCloud()
      .then(({ db, fs }) => fs.deleteDoc(fs.doc(db, 'products', id)))
      .catch(() => {});
  }, []);

  const saveCategory = useCallback(
    async (input: Omit<Category, 'id'> & { id?: string }): Promise<Category> => {
      const id = input.id || `cat-${Date.now().toString(36)}`;
      const record: Category = { ...input, id, createdAt: input.createdAt || Date.now() };
      setCategories((prev) => {
        const idx = prev.findIndex((c) => c.id === id);
        const next = (idx >= 0 ? prev.map((c, i) => (i === idx ? record : c)) : [...prev, record]).sort(
          (a, b) => (a.order ?? 0) - (b.order ?? 0)
        );
        writeStorage(CATEGORIES_KEY, next);
        return next;
      });
      void getCloud()
        .then(({ db, fs }) => fs.setDoc(fs.doc(db, 'categories', id), record, { merge: true }))
        .catch(() => {});
      return record;
    },
    []
  );

  const deleteCategory = useCallback(async (id: string) => {
    setCategories((prev) => {
      const next = prev.filter((c) => c.id !== id);
      writeStorage(CATEGORIES_KEY, next);
      return next;
    });
    void getCloud()
      .then(({ db, fs }) => fs.deleteDoc(fs.doc(db, 'categories', id)))
      .catch(() => {});
  }, []);

  const saveSettings = useCallback(async (partial: Partial<StoreSettings>) => {
    let updated!: StoreSettings;
    setSettings((prev) => {
      updated = mergeSettings({
        ...prev,
        ...partial,
        deliveryChargeInsideDhaka:
          partial.deliveryZones && partial.deliveryZones[0]
            ? partial.deliveryZones[0].charge
            : partial.deliveryChargeInsideDhaka ?? prev.deliveryChargeInsideDhaka,
        deliveryChargeOutsideDhaka:
          partial.deliveryZones && partial.deliveryZones[1]
            ? partial.deliveryZones[1].charge
            : partial.deliveryChargeOutsideDhaka ?? prev.deliveryChargeOutsideDhaka,
      });
      writeStorage(SETTINGS_KEY, updated);
      return updated;
    });
    if (updated) {
      void getCloud()
        .then(({ db, fs }) =>
          fs.setDoc(fs.doc(db, 'settings', 'store'), { ...updated, updatedAt: Date.now() }, { merge: true })
        )
        .catch(() => {});
    }
  }, []);

  // Orders CRUD — instant local update + background cloud sync
  const placeOrder = useCallback(async (orderInput: Omit<Order, 'id'>): Promise<Order> => {
    const id = `ord-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const record: Order = { ...orderInput, id };
    setOrders((prev) => {
      const next = [record, ...prev];
      writeStorage(ORDERS_KEY, next);
      return next;
    });

    // Decrement product stock cleanly
    setProducts((prev) => {
      const next = prev.map((prod) => {
        const bought = record.items
          .filter((i) => i.productId === prod.id)
          .reduce((sum, i) => sum + i.quantity, 0);
        if (bought <= 0) return prod;
        return { ...prod, stock: Math.max(0, prod.stock - bought) };
      });
      writeStorage(PRODUCTS_KEY, next);
      return next;
    });

    void getCloud()
      .then(({ db, fs }) => fs.setDoc(fs.doc(db, 'orders', id), record))
      .catch(() => {});
    return record;
  }, []);

  const updateOrderStatus = useCallback(async (orderId: string, status: OrderStatus) => {
    const updatedAt = Date.now();
    setOrders((prev) => {
      const next = prev.map((o) => (o.id === orderId ? { ...o, status, updatedAt } : o));
      writeStorage(ORDERS_KEY, next);
      return next;
    });
    void getCloud()
      .then(({ db, fs }) => fs.updateDoc(fs.doc(db, 'orders', orderId), { status, updatedAt }))
      .catch(() => {});
  }, []);

  const deleteOrder = useCallback(async (orderId: string) => {
    setOrders((prev) => {
      const next = prev.filter((o) => o.id !== orderId);
      writeStorage(ORDERS_KEY, next);
      return next;
    });
    void getCloud()
      .then(({ db, fs }) => fs.deleteDoc(fs.doc(db, 'orders', orderId)))
      .catch(() => {});
  }, []);

  // Customer Accounts
  const currentCustomer = useMemo(
    () => customers.find((c) => c.id === currentCustomerId) || null,
    [customers, currentCustomerId]
  );

  const registerCustomer = useCallback(
    async (data: {
      fullName: string;
      phone: string;
      password: string;
      email?: string;
      address?: string;
    }) => {
      const cleanPhone = data.phone.trim();
      const exists = customers.some((c) => c.phone === cleanPhone);
      if (exists) {
        return { ok: false, error: 'An account with this phone number already exists. Please sign in.' };
      }
      const passwordHash = await hashCustomerSecret(cleanPhone, data.password);
      const id = `cust-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const account: CustomerAccount = {
        id,
        fullName: data.fullName.trim(),
        phone: cleanPhone,
        email: data.email?.trim() || '',
        address: data.address?.trim() || '',
        passwordHash,
        createdAt: Date.now(),
      };
      setCustomers((prev) => {
        const next = [account, ...prev];
        writeStorage(CUSTOMERS_KEY, next);
        return next;
      });
      setCurrentCustomerId(id);
      void getCloud()
        .then(({ db, fs }) => fs.setDoc(fs.doc(db, 'customers', id), account))
        .catch(() => {});
      return { ok: true };
    },
    [customers]
  );

  const loginCustomer = useCallback(
    async (phone: string, password: string) => {
      const cleanPhone = phone.trim();
      const match = customers.find((c) => c.phone === cleanPhone);
      if (!match) {
        return { ok: false, error: 'No account found for this phone number.' };
      }
      const hash = await hashCustomerSecret(cleanPhone, password);
      if (hash !== match.passwordHash) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }
      setCurrentCustomerId(match.id);
      return { ok: true };
    },
    [customers]
  );

  const logoutCustomer = useCallback(() => {
    setCurrentCustomerId(null);
  }, []);

  const updateCustomerProfile = useCallback(
    (updates: { fullName?: string; email?: string; address?: string }) => {
      if (!currentCustomerId) return;
      setCustomers((prev) =>
        prev.map((c) => (c.id === currentCustomerId ? { ...c, ...updates } : c))
      );
    },
    [currentCustomerId]
  );

  // Cart & Wishlist
  const addToCart = useCallback((item: Omit<CartItem, 'key'>, openDrawer = true) => {
    const key = `${item.productId}::${item.size || 'default'}::${item.color || 'default'}`;
    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) {
        const maxQty = item.stock > 0 ? item.stock : 99;
        return prev.map((c) =>
          c.key === key ? { ...c, quantity: Math.min(maxQty, c.quantity + item.quantity) } : c
        );
      }
      return [...prev, { ...item, key }];
    });
    if (openDrawer) setCartOpen(true);
  }, []);

  const updateCartQty = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        const maxQty = item.stock > 0 ? item.stock : 99;
        return { ...item, quantity: Math.min(maxQty, quantity) };
      })
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const triggerSpotlightPreview = useCallback(() => {
    setSpotlightTrigger((n) => n + 1);
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      categories,
      settings,
      orders,
      customers,
      currentCustomer,
      catalogLoading,
      catalogError,
      cloudSynced,
      refreshCatalog,
      adminUnlocked,
      unlockAdmin,
      lockAdmin,
      saveProduct,
      deleteProduct,
      saveCategory,
      deleteCategory,
      saveSettings,
      placeOrder,
      updateOrderStatus,
      deleteOrder,
      registerCustomer,
      loginCustomer,
      logoutCustomer,
      updateCustomerProfile,
      cart,
      cartCount,
      cartSubtotal,
      cartOpen,
      setCartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      wishlist,
      toggleWishlist,
      isWishlisted,
      language,
      setLanguage,
      toasts,
      showToast,
      dismissToast,
      spotlightTrigger,
      triggerSpotlightPreview,
    }),
    [
      products,
      categories,
      settings,
      orders,
      customers,
      currentCustomer,
      catalogLoading,
      catalogError,
      cloudSynced,
      refreshCatalog,
      adminUnlocked,
      unlockAdmin,
      lockAdmin,
      saveProduct,
      deleteProduct,
      saveCategory,
      deleteCategory,
      saveSettings,
      placeOrder,
      updateOrderStatus,
      deleteOrder,
      registerCustomer,
      loginCustomer,
      logoutCustomer,
      updateCustomerProfile,
      cart,
      cartCount,
      cartSubtotal,
      cartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      wishlist,
      toggleWishlist,
      isWishlisted,
      language,
      setLanguage,
      toasts,
      showToast,
      dismissToast,
      spotlightTrigger,
      triggerSpotlightPreview,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
