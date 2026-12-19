/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { FirebaseProvider, useFirebase } from './context/FirebaseContext';
import { OFFICIAL_CATALOG } from './data/catalog';
import { HomePage } from './pages/HomePage';
import { BuyPage } from './pages/BuyPage';
import { SellPage } from './pages/SellPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { SignInPage } from './pages/SignInPage';
import {
  fetchActiveListings,
  fetchMyInquiries,
  fetchMyListings,
  fetchMyOrders,
} from './services/firestoreService';
import {
  calculateCartTotals,
  updateCartQuantity,
  upsertCartItem,
} from './utils/marketplace';
import type {
  CartItem,
  InquiryRecord,
  MarketplaceProduct,
  OrderRecord,
  PageRoute,
  ProductCategory,
} from './types';

const CART_STORAGE_KEY = 'sm_corp_cart_v1';
const VALID_PAGES: PageRoute[] = ['home', 'buy', 'sell', 'about', 'contact', 'signin'];

function resolveInitialPage(): PageRoute {
  const hash = window.location.hash.replace('#', '').toLowerCase() as PageRoute;
  if (VALID_PAGES.includes(hash)) return hash;
  const param = new URLSearchParams(window.location.search).get('page') as PageRoute | null;
  if (param && VALID_PAGES.includes(param)) return param;
  return 'home';
}

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

function AppContent() {
  const { user, authReady } = useFirebase();
  const [currentPage, setCurrentPage] = useState<PageRoute>(resolveInitialPage);
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [cart, setCart] = useState<CartItem[]>(readStoredCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<MarketplaceProduct | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [communityListings, setCommunityListings] = useState<MarketplaceProduct[]>([]);
  const [loadingListings, setLoadingListings] = useState(false);

  const [myListings, setMyListings] = useState<MarketplaceProduct[]>([]);
  const [myOrders, setMyOrders] = useState<OrderRecord[]>([]);
  const [myInquiries, setMyInquiries] = useState<InquiryRecord[]>([]);
  const [loadingMine, setLoadingMine] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const onHashChange = () => setCurrentPage(resolveInitialPage());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const loadActiveListings = useCallback(async () => {
    setLoadingListings(true);
    try {
      const items = await fetchActiveListings();
      setCommunityListings(items);
    } catch {
      // Graceful degradation: official catalog remains browsable
    } finally {
      setLoadingListings(false);
    }
  }, []);

  const loadAccountData = useCallback(async (uid: string) => {
    setLoadingMine(true);
    try {
      const [listings, orders, inquiries] = await Promise.all([
        fetchMyListings(uid),
        fetchMyOrders(uid),
        fetchMyInquiries(uid),
      ]);
      setMyListings(listings);
      setMyOrders(orders);
      setMyInquiries(inquiries);
    } catch {
      // Error logged via handleFirestoreError
    } finally {
      setLoadingMine(false);
    }
  }, []);

  useEffect(() => {
    void loadActiveListings();
  }, [loadActiveListings]);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setMyListings([]);
      setMyOrders([]);
      setMyInquiries([]);
      return;
    }
    void loadAccountData(user.uid);
  }, [authReady, user, loadAccountData]);

  const allProducts = useMemo(
    () => [...communityListings, ...OFFICIAL_CATALOG],
    [communityListings],
  );

  const { itemCount } = useMemo(() => calculateCartTotals(cart), [cart]);

  const handleNavigate = (page: PageRoute, category?: 'All' | ProductCategory) => {
    if (category) setSelectedCategory(category);
    setCurrentPage(page);
    window.location.hash = page === 'home' ? '' : page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product: MarketplaceProduct, quantity = 1) => {
    setCart((prev) => upsertCartItem(prev, product, quantity));
    showToast(`Added ${product.title} to cart`);
  };

  const handleUpdateCartQty = (id: string, nextQty: number) => {
    setCart((prev) => updateCartQuantity(prev, id, nextQty));
  };

  const handleListingCreated = (listing: MarketplaceProduct) => {
    setCommunityListings((prev) => [listing, ...prev]);
    setMyListings((prev) => [listing, ...prev]);
    showToast(`Published "${listing.title}" to Buy marketplace`);
  };

  const handleRefreshAll = () => {
    void loadActiveListings();
    if (user) void loadAccountData(user.uid);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header
        currentPage={currentPage}
        onNavigate={(page) => handleNavigate(page)}
        cartCount={itemCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onAddToCart={(product) => handleAddToCart(product, 1)}
            onSelectProduct={setSelectedProduct}
          />
        )}

        {currentPage === 'buy' && (
          <BuyPage
            products={allProducts}
            loadingListings={loadingListings}
            initialCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            onAddToCart={(product) => handleAddToCart(product, 1)}
            onSelectProduct={setSelectedProduct}
            onNavigate={(page) => handleNavigate(page)}
          />
        )}

        {currentPage === 'sell' && (
          <SellPage
            myListings={myListings}
            loadingMine={loadingMine}
            onListingCreated={handleListingCreated}
            onListingUpdated={handleRefreshAll}
            onViewInMarketplace={() => handleNavigate('buy', 'All')}
          />
        )}

        {currentPage === 'about' && (
          <AboutPage onNavigate={(page) => handleNavigate(page)} />
        )}

        {currentPage === 'contact' && (
          <ContactPage
            onInquiryCreated={(inq) => {
              setMyInquiries((prev) => [inq, ...prev]);
              showToast('Inquiry submitted to SM Corporation desk');
            }}
          />
        )}

        {currentPage === 'signin' && (
          <SignInPage
            myListings={myListings}
            myOrders={myOrders}
            myInquiries={myInquiries}
            onRefreshAccountData={handleRefreshAll}
            onNavigate={(page) => handleNavigate(page)}
          />
        )}
      </main>

      <Footer onNavigate={(page) => handleNavigate(page)} />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateCartQty}
        onClearCart={() => setCart([])}
        onOrderCreated={(order) => setMyOrders((prev) => [order, ...prev])}
      />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#0F172A] text-white px-5 py-3 text-sm font-medium shadow-md border border-slate-700"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <AppContent />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
