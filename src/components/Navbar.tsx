import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export type ActivePage = 'storefront' | 'orders' | 'admin';

interface NavbarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onOpenCart: () => void;
  onOpenLogin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  onOpenCart,
  onOpenLogin,
}) => {
  const { currentUser, cartCount, logout } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (page: ActivePage) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E5E0D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('storefront')}
          className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-[#1F1D1A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B5A2B]"
        >
          NusaKarya
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C554C]">
          <button
            type="button"
            onClick={() => handleNav('storefront')}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              activePage === 'storefront'
                ? 'text-[#1F1D1A] border-[#1F1D1A]'
                : 'border-transparent hover:text-[#1F1D1A] hover:border-[#C5BEB3]'
            }`}
          >
            Katalog
          </button>

          <button
            type="button"
            onClick={() => handleNav('orders')}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              activePage === 'orders'
                ? 'text-[#1F1D1A] border-[#1F1D1A]'
                : 'border-transparent hover:text-[#1F1D1A] hover:border-[#C5BEB3]'
            }`}
          >
            Riwayat Order
          </button>

          <button
            type="button"
            onClick={() => handleNav('admin')}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              activePage === 'admin'
                ? 'text-[#1F1D1A] border-[#1F1D1A]'
                : 'border-transparent hover:text-[#1F1D1A] hover:border-[#C5BEB3]'
            }`}
          >
            Admin Panel
          </button>

          {currentUser ? (
            <button
              type="button"
              onClick={logout}
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent text-[#8B5A2B] hover:text-[#1F1D1A] hover:border-[#C5BEB3] transition-colors cursor-pointer max-w-[190px] truncate"
              title={`Keluar dari ${currentUser.name}`}
            >
              Keluar ({currentUser.name.split(' ')[0]})
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent text-[#5C554C] hover:text-[#1F1D1A] hover:border-[#C5BEB3] transition-colors cursor-pointer"
            >
              Masuk Demo
            </button>
          )}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#1F1D1A] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#36322D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5A2B]"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="tabular-nums">Keranjang ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="md:hidden p-2.5 text-[#1F1D1A] border border-[#E5E0D8] rounded-lg hover:bg-[#F2EFE9]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E5E0D8] bg-[#FAF9F6] px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleNav('storefront')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-[#1F1D1A] rounded-lg hover:bg-[#F2EFE9]"
          >
            Katalog Furniture
          </button>
          <button
            type="button"
            onClick={() => handleNav('orders')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-[#1F1D1A] rounded-lg hover:bg-[#F2EFE9]"
          >
            Riwayat Order
          </button>
          <button
            type="button"
            onClick={() => handleNav('admin')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-[#1F1D1A] rounded-lg hover:bg-[#F2EFE9]"
          >
            Admin Panel
          </button>
          {currentUser ? (
            <button
              type="button"
              onClick={() => {
                logout();
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-[#8B5A2B] rounded-lg hover:bg-[#F2EFE9]"
            >
              Keluar ({currentUser.name})
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenLogin();
              }}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-[#8B5A2B] rounded-lg hover:bg-[#F2EFE9]"
            >
              Masuk Akun Demo
            </button>
          )}
        </div>
      )}
    </header>
  );
};
