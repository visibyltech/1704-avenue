/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AboutPage, ContactPage } from './components/AboutContactPages';
import { AdminDashboard } from './components/AdminDashboard';
import { CartDrawer } from './components/CartDrawer';
import { AIChatWidget } from './components/AIChatWidget';
import { CatalogPage } from './components/CatalogPage';
import { CheckoutPage } from './components/CheckoutPage';
import { CorporatePage } from './components/CorporatePage';
import { CustomerDashboard } from './components/CustomerDashboard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { Navbar } from './components/Navbar';
import { ProductDetailPage } from './components/ProductDetailPage';

const ToastRack: React.FC = () => {
  const { toasts } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 space-y-2 max-w-sm w-full pointer-events-none px-4 sm:px-0 no-print">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-xs font-medium border ${
            t.tone === 'error'
              ? 'bg-red-950 text-white border-red-800'
              : t.tone === 'success'
                ? 'bg-[#14111A] text-white border-[#C6A253]/50'
                : 'bg-white text-[#14111A] border-[#E6DDF2]'
          }`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
};

const UnifiedAppShell: React.FC = () => {
  const { activeSection } = useStore();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {activeSection === 'home' && <HomePage />}
        {activeSection === 'shop' && <CatalogPage mode="shop" />}
        {activeSection === 'printing-branding' && <CatalogPage mode="printing-branding" />}
        {activeSection === 'crafted' && <CatalogPage mode="crafted" />}
        {activeSection === 'product' && <ProductDetailPage />}
        {activeSection === 'checkout' && <CheckoutPage />}
        {activeSection === 'corporate' && <CorporatePage />}
        {activeSection === 'about' && <AboutPage />}
        {activeSection === 'contact' && <ContactPage />}
        {activeSection === 'account' && <CustomerDashboard />}
        {activeSection === 'admin' && <AdminDashboard />}
      </main>
      <Footer />
      <CartDrawer />
      <AIChatWidget />
      <ToastRack />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <UnifiedAppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
