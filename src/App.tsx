import React, { useState } from 'react';
import { ActivePage, Navbar } from './components/Navbar';
import { StorefrontView } from './components/StorefrontView';
import { CustomerOrdersView } from './components/CustomerOrdersView';
import { AdminPanelView } from './components/AdminPanelView';
import { CartDrawer } from './components/CartDrawer';
import { LoginModal } from './components/LoginModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StoreProvider, useStore } from './context/StoreContext';
import { Order, Product } from './types';

const AppShell: React.FC = () => {
  const { toastMessage, dbConnected } = useStore();
  const [activePage, setActivePage] = useState<ActivePage>('storefront');
  const [cartOpen, setCartOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [highlightedOrder, setHighlightedOrder] = useState<Order | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1F1D1A]">
      <Navbar
        activePage={activePage}
        onNavigate={(page) => {
          setActivePage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenCart={() => setCartOpen(true)}
        onOpenLogin={() => setLoginOpen(true)}
      />

      {!dbConnected && (
        <div className="bg-[#FDF2F2] border-b border-[#E8C5C5] px-4 py-2 text-center text-xs text-[#8E2A2A]">
          Koneksi real-time sedang menyambungkan ulang ke server database.
        </div>
      )}

      <div className="flex-1">
        {activePage === 'storefront' && (
          <StorefrontView
            onSelectProduct={(p) => setSelectedProduct(p)}
            onOpenCart={() => setCartOpen(true)}
          />
        )}

        {activePage === 'orders' && (
          <CustomerOrdersView
            highlightedOrder={highlightedOrder}
            onClearHighlightedOrder={() => setHighlightedOrder(null)}
            onOpenLogin={() => setLoginOpen(true)}
          />
        )}

        {activePage === 'admin' && <AdminPanelView />}
      </div>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E5E0D8] bg-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#736B60]">
          <p>
            © {new Date().getFullYear()} NusaKarya Living · Marketplace Furniture Latihan (Akun
            Demo)
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActivePage('storefront')}
              className="hover:text-[#1F1D1A] cursor-pointer"
            >
              Katalog 12 Produk
            </button>
            <button
              type="button"
              onClick={() => setActivePage('orders')}
              className="hover:text-[#1F1D1A] cursor-pointer"
            >
              Riwayat Order
            </button>
            <button
              type="button"
              onClick={() => setActivePage('admin')}
              className="hover:text-[#1F1D1A] cursor-pointer"
            >
              Admin Panel
            </button>
          </div>
        </div>
      </footer>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onOpenCart={() => setCartOpen(true)}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onOpenLogin={() => setLoginOpen(true)}
        onOrderCreated={(order) => {
          setHighlightedOrder(order);
          setActivePage('orders');
        }}
      />

      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSuccess={(role) => {
          if (role === 'admin') {
            setActivePage('admin');
          }
        }}
      />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[#1F1D1A] text-[#FAF9F6] text-xs font-medium px-4 py-3 rounded-lg shadow-lg border border-[#36322D]"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
