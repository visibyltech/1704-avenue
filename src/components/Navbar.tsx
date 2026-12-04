import React, { useState } from 'react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { NavSection } from '../types';

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'shop', label: 'Shop' },
  { id: 'printing-branding', label: 'Printing & Branding' },
  { id: 'crafted', label: 'Event Printing & Luxury Packaging' },
  { id: 'corporate', label: 'Corporate Solutions' },
  { id: 'about', label: 'About Us' },
  { id: 'contact', label: 'Contact' },
];

export const Navbar: React.FC = () => {
  const {
    activeSection,
    navigate,
    cartCount,
    setCartOpen,
    user,
    isAdmin,
    searchQuery,
    setSearchQuery,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const handleNavClick = (id: NavSection) => {
    setMobileMenuOpen(false);
    if (id === 'printing-branding') {
      navigate('printing-branding', { brandFilter: 'avenue', categoryFilter: 'all' });
    } else if (id === 'crafted') {
      navigate('crafted', { brandFilter: 'crafted', categoryFilter: 'all' });
    } else if (id === 'shop') {
      navigate('shop', { brandFilter: 'all', categoryFilter: 'all' });
    } else {
      navigate(id);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate('shop', { brandFilter: 'all', categoryFilter: 'all' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E6DDF2] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark Logo (Original 1704 Avenue Logo unchanged) */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B0A6E] rounded-md py-1"
          aria-label="1704 Avenue Home"
        >
          <img
            src="/assets/aistudio/1704-avenue-logo_e1a51a22.png"
            alt="1704 Avenue"
            className="h-9 sm:h-10 w-auto object-contain"
          />
        </button>

        {/* Zone 2: Single-line Primary Navigation */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            const isCraftedLink = item.id === 'crafted';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? isCraftedLink
                      ? 'text-[#8C6D23]'
                      : 'text-[#3B0A6E]'
                    : 'text-slate-600 hover:text-[#14111A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className={`absolute inset-x-0 bottom-0 h-0.5 rounded-full ${
                      isCraftedLink ? 'bg-[#C6A253]' : 'bg-[#3B0A6E]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="p-2.5 text-slate-700 hover:text-[#3B0A6E] hover:bg-[#F3EDF9] rounded-lg transition-colors cursor-pointer"
            aria-label="Search catalog"
          >
            <Search className="w-4 h-4" />
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNavClick('admin')}
              className={`hidden sm:inline-flex px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeSection === 'admin'
                  ? 'bg-[#3B0A6E] text-white'
                  : 'bg-[#F3EDF9] text-[#3B0A6E] hover:bg-[#E6DDF2]'
              }`}
            >
              Admin
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNavClick('account')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeSection === 'account'
                ? 'bg-[#3B0A6E] text-white'
                : 'text-slate-700 hover:bg-[#F3EDF9] hover:text-[#3B0A6E]'
            }`}
            aria-label="Customer Account"
          >
            <User className="w-4 h-4" />
            <span className="hidden sm:inline">{user ? 'Account' : 'Sign In'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex items-center gap-2 px-3.5 py-2 bg-[#3B0A6E] text-white text-xs font-medium rounded-lg hover:bg-[#27054B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Open Unified Cart"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="font-mono tabular-nums text-[11px] bg-white/15 px-1.5 py-0.5 rounded">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2.5 text-slate-700 hover:bg-[#F3EDF9] rounded-lg cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E6DDF2] bg-[#FAF9FC] py-3 px-4 sm:px-6 lg:px-8">
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID cards, roll-up banners, pizza boxes, gatefold invitations, asoebi boxes..."
              className="w-full bg-white border border-[#E6DDF2] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
              autoFocus
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#3B0A6E] text-white text-xs font-medium rounded-lg hover:bg-[#27054B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E6DDF2] bg-white px-4 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeSection === item.id
                  ? 'bg-[#F3EDF9] text-[#3B0A6E]'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNavClick('admin')}
              className="w-full text-left px-4 py-3 rounded-lg text-sm font-semibold text-[#3B0A6E] bg-[#F3EDF9] cursor-pointer"
            >
              Central Administration
            </button>
          )}
        </div>
      )}
    </header>
  );
};
