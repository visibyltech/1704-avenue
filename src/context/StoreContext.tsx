import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_COMPANY_PROFILE, INITIAL_PRODUCTS } from '../data/catalog';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type {
  AdminMember,
  BrandId,
  CartItem,
  CompanyProfile,
  ContactInquiry,
  IntegrationStatus,
  NavSection,
  Order,
  Product,
  Quotation,
  RecurringSupplyPlan,
  UserProfile,
} from '../types';

interface ToastMessage {
  id: string;
  text: string;
  tone?: 'default' | 'success' | 'error';
}

interface StoreContextValue {
  // Navigation
  activeSection: NavSection;
  navigate: (section: NavSection, options?: { brandFilter?: BrandId | 'all'; categoryFilter?: string; productId?: string }) => void;
  selectedProductId: string | null;
  selectedProduct: Product | null;
  shopBrandFilter: BrandId | 'all';
  setShopBrandFilter: (brand: BrandId | 'all') => void;
  shopCategoryFilter: string;
  setShopCategoryFilter: (categoryId: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Auth & User
  user: User | null;
  authReady: boolean;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;

  // Data
  products: Product[];
  companyProfile: CompanyProfile;
  orders: Order[];
  quotes: Quotation[];
  recurringPlans: RecurringSupplyPlan[];
  admins: AdminMember[];
  customers: UserProfile[];
  inquiries: ContactInquiry[];
  integrations: IntegrationStatus;

  // Cart
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'cartItemId'>) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotalNgn: number;
  cartHasUnpricedItems: boolean;

  // Actions
  notify: (text: string, tone?: ToastMessage['tone']) => void;
  toasts: ToastMessage[];
  seedCatalogToFirestore: () => Promise<void>;
  refreshUserProfile: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = '1704_unified_cart_v1';

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [shopBrandFilter, setShopBrandFilter] = useState<BrandId | 'all'>('all');
  const [shopCategoryFilter, setShopCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Keep in-app navigation in browser history so Android/browser Back returns
  // to the previous page inside 1704 Avenue instead of leaving the website.
  useEffect(() => {
    const currentRoute = {
      appNavigation: true,
      section: activeSection,
      productId: selectedProductId,
      brandFilter: shopBrandFilter,
      categoryFilter: shopCategoryFilter,
    };
    window.history.replaceState(
      { ...window.history.state, ...currentRoute },
      '',
      window.location.href
    );

    const handlePopState = (event: PopStateEvent) => {
      const route = event.state;
      if (!route?.appNavigation) {
        setActiveSection('home');
        setSelectedProductId(null);
        setShopBrandFilter('all');
        setShopCategoryFilter('all');
        return;
      }
      setActiveSection(route.section || 'home');
      setSelectedProductId(route.productId || null);
      setShopBrandFilter(route.brandFilter || 'all');
      setShopCategoryFilter(route.categoryFilter || 'all');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);


  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isStaffAdmin, setIsStaffAdmin] = useState<boolean>(false);

  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile>(DEFAULT_COMPANY_PROFILE);
  const [orders, setOrders] = useState<Order[]>([]);
  const [quotes, setQuotes] = useState<Quotation[]>([]);
  const [recurringPlans, setRecurringPlans] = useState<RecurringSupplyPlan[]>([]);
  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationStatus>({
    paystack: { configured: false, publicKey: '' },
    flutterwave: { configured: false, publicKey: '' },
    cloudinary: { configured: false, cloudName: '', uploadPreset: '' },
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as CartItem[];
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'default') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  // Fetch server integration availability
  useEffect(() => {
    fetch('/api/integrations/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: IntegrationStatus | null) => {
        if (data) setIntegrations(data);
      })
      .catch(() => {
        // ignore network errors during boot
      });
  }, []);

  // Merge Firestore products with baseline catalog so storefront is complete and live prices override defaults
  const products = useMemo(() => {
    if (firestoreProducts.length === 0) return INITIAL_PRODUCTS;
    const byId = new Map<string, Product>();
    for (const item of INITIAL_PRODUCTS) {
      byId.set(item.id, item);
    }
    for (const item of firestoreProducts) {
      const base = byId.get(item.id);
      byId.set(item.id, base ? { ...base, ...item } : item);
    }
    return Array.from(byId.values());
  }, [firestoreProducts]);

  const selectedProduct = useMemo(() => {
    if (!selectedProductId) return null;
    return products.find((p) => p.id === selectedProductId) || null;
  }, [products, selectedProductId]);

  const isAdmin = useMemo(() => {
    if (!user || !user.emailVerified) return false;
    return user.email === BOOTSTRAP_ADMIN_EMAIL || isStaffAdmin;
  }, [user, isStaffAdmin]);

  // Public products & siteSettings listeners
  useEffect(() => {
    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snap) => {
        const list: Product[] = [];
        snap.forEach((docSnap) => {
          list.push(docSnap.data() as Product);
        });
        setFirestoreProducts(list);
      },
      (error) => {
        console.warn('Products listener warning:', error.message);
      }
    );

    const unsubProfile = onSnapshot(
      doc(db, 'siteSettings', 'companyProfile'),
      (snap) => {
        if (snap.exists()) {
          setCompanyProfile({ ...DEFAULT_COMPANY_PROFILE, ...(snap.data() as CompanyProfile) });
        }
      },
      (error) => {
        console.warn('SiteSettings listener warning:', error.message);
      }
    );

    return () => {
      unsubProducts();
      unsubProfile();
    };
  }, []);

  const refreshUserProfile = useCallback(async () => {
    const current = auth.currentUser;
    if (!current || !current.emailVerified) return;
    const userRef = doc(db, 'users', current.uid);
    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        setUserProfile(snap.data() as UserProfile);
      } else {
        const initial: UserProfile = {
          uid: current.uid,
          email: current.email || '',
          displayName: current.displayName || current.email?.split('@')[0] || 'Customer',
          phone: '',
          companyName: '',
          addresses: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, initial);
        const created = await getDoc(userRef);
        if (created.exists()) {
          setUserProfile(created.data() as UserProfile);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${current.uid}`);
    }
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        setUserProfile(null);
        setIsStaffAdmin(false);
        setOrders([]);
        setQuotes([]);
        setRecurringPlans([]);
        setAdmins([]);
        setCustomers([]);
        setInquiries([]);
        return;
      }

      if (firebaseUser.emailVerified) {
        // Check staff admin doc if not bootstrap admin
        try {
          const adminDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
          setIsStaffAdmin(adminDoc.exists() && Boolean(adminDoc.data()?.active));
        } catch {
          setIsStaffAdmin(false);
        }
        await refreshUserProfile().catch(() => undefined);
      }
    });

    return () => unsub();
  }, [refreshUserProfile]);

  // Authenticated collection listeners (orders, quotes, recurringPlans, plus admin collections)
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;

    const ordersQ = isAdmin
      ? query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'orders'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));

    const unsubOrders = onSnapshot(
      ordersQ,
      (snap) => {
        const list: Order[] = [];
        snap.forEach((d) => list.push({ ...(d.data() as Order), id: d.id }));
        setOrders(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const quotesQ = isAdmin
      ? query(collection(db, 'quotes'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'quotes'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));

    const unsubQuotes = onSnapshot(
      quotesQ,
      (snap) => {
        const list: Quotation[] = [];
        snap.forEach((d) => list.push({ ...(d.data() as Quotation), id: d.id }));
        setQuotes(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'quotes')
    );

    const plansQ = isAdmin
      ? query(collection(db, 'recurringPlans'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'recurringPlans'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));

    const unsubPlans = onSnapshot(
      plansQ,
      (snap) => {
        const list: RecurringSupplyPlan[] = [];
        snap.forEach((d) => list.push({ ...(d.data() as RecurringSupplyPlan), id: d.id }));
        setRecurringPlans(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'recurringPlans')
    );

    let unsubAdmins = () => {};
    let unsubCustomers = () => {};
    let unsubInquiries = () => {};

    if (isAdmin) {
      unsubAdmins = onSnapshot(
        collection(db, 'admins'),
        (snap) => {
          const list: AdminMember[] = [];
          snap.forEach((d) => list.push({ ...(d.data() as AdminMember), id: d.id }));
          setAdmins(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'admins')
      );

      unsubCustomers = onSnapshot(
        collection(db, 'users'),
        (snap) => {
          const list: UserProfile[] = [];
          snap.forEach((d) => list.push(d.data() as UserProfile));
          setCustomers(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'users')
      );

      unsubInquiries = onSnapshot(
        query(collection(db, 'inquiries'), orderBy('createdAt', 'desc')),
        (snap) => {
          const list: ContactInquiry[] = [];
          snap.forEach((d) => list.push({ ...(d.data() as ContactInquiry), id: d.id }));
          setInquiries(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'inquiries')
      );
    }

    return () => {
      unsubOrders();
      unsubQuotes();
      unsubPlans();
      unsubAdmins();
      unsubCustomers();
      unsubInquiries();
    };
  }, [authReady, user, isAdmin]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      notify('Signed in to your 1704 Avenue account.', 'success');
    } catch (error) {
      console.error('Sign in failed:', error);
      notify('Sign-in was cancelled or blocked by popup settings.', 'error');
    }
  }, [notify]);

  const logout = useCallback(async () => {
    await signOut(auth);
    notify('Signed out.', 'default');
  }, [notify]);

  const navigate = useCallback(
    (
      section: NavSection,
      options?: { brandFilter?: BrandId | 'all'; categoryFilter?: string; productId?: string }
    ) => {
      const nextBrand = options?.brandFilter ?? shopBrandFilter;
      const nextCategory = options?.categoryFilter ?? shopCategoryFilter;
      const nextProductId = options?.productId !== undefined ? options.productId : selectedProductId;

      window.history.pushState(
        {
          appNavigation: true,
          section,
          productId: nextProductId,
          brandFilter: nextBrand,
          categoryFilter: nextCategory,
        },
        '',
        window.location.href
      );

      setActiveSection(section);
      if (options?.brandFilter !== undefined) setShopBrandFilter(options.brandFilter);
      if (options?.categoryFilter !== undefined) setShopCategoryFilter(options.categoryFilter);
      if (options?.productId !== undefined) setSelectedProductId(options.productId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [shopBrandFilter, shopCategoryFilter, selectedProductId]
  );

  const addToCart = useCallback(
    (item: Omit<CartItem, 'cartItemId'>) => {
      const cartItemId = `${item.productId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setCart((prev) => [...prev, { ...item, cartItemId }]);
      setCartOpen(true);
      notify(`${item.productName} added to unified bag.`, 'success');
    },
    [notify]
  );

  const updateCartQuantity = useCallback((cartItemId: string, quantity: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity: Math.max(1, quantity) } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(() => cart.length, [cart]);

  const cartSubtotalNgn = useMemo(
    () =>
      cart.reduce((sum, item) => {
        if (item.pricingConfigured && typeof item.unitPriceNgn === 'number') {
          return sum + item.unitPriceNgn * item.quantity;
        }
        return sum;
      }, 0),
    [cart]
  );

  const cartHasUnpricedItems = useMemo(
    () => cart.some((item) => !item.pricingConfigured || item.unitPriceNgn === null),
    [cart]
  );

  const seedCatalogToFirestore = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const batch = writeBatch(db);
      for (const prod of INITIAL_PRODUCTS) {
        const ref = doc(db, 'products', prod.id);
        batch.set(
          ref,
          {
            id: prod.id,
            brand: prod.brand,
            categoryId: prod.categoryId,
            categoryName: prod.categoryName,
            name: prod.name,
            slug: prod.slug,
            summary: prod.summary,
            description: prod.description,
            imageUrl: prod.imageUrl || '',
            basePriceNgn: prod.basePriceNgn,
            pricingConfigured: prod.pricingConfigured,
            minOrderQty: prod.minOrderQty,
            leadTimeDays: prod.leadTimeDays,
            materials: prod.materials,
            sizes: prod.sizes,
            finishes: prod.finishes,
            active: prod.active,
            featured: Boolean(prod.featured),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
      await batch.commit();
      notify('Full 1704 Avenue & 1704 Crafted catalog synced to Firestore.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  }, [isAdmin, notify]);

  return (
    <StoreContext.Provider
      value={{
        activeSection,
        navigate,
        selectedProductId,
        selectedProduct,
        shopBrandFilter,
        setShopBrandFilter,
        shopCategoryFilter,
        setShopCategoryFilter,
        searchQuery,
        setSearchQuery,
        user,
        authReady,
        userProfile,
        isAdmin,
        signInWithGoogle,
        logout,
        products,
        companyProfile,
        orders,
        quotes,
        recurringPlans,
        admins,
        customers,
        inquiries,
        integrations,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotalNgn,
        cartHasUnpricedItems,
        notify,
        toasts,
        seedCatalogToFirestore,
        refreshUserProfile,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
