import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { COMPANY } from '../data/company';
import type { PageRoute } from '../types';
import { useFirebase } from '../context/FirebaseContext';

interface HeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_ITEMS: Array<{ id: PageRoute; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'buy', label: 'Buy' },
  { id: 'sell', label: 'Sell' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export function Header({ currentPage, onNavigate, cartCount, onOpenCart }: HeaderProps) {
  const { user } = useFirebase();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PageRoute) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark + real SM emblem */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left shrink-0 whitespace-nowrap cursor-pointer focus-visible:outline-2"
        >
          <img
            src={COMPANY.logoUrl}
            alt="SM Corporation logo"
            className="w-8 h-8 object-contain shrink-0"
          />
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0">
            SM Corporation
          </span>
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0F172A]'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#DC2626] transition-opacity ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary action + compact cart trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping cart (${cartCount} items)`}
            className="relative inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-sm font-medium text-slate-700 hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="font-mono text-xs tabular-nums">{cartCount}</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('signin')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold bg-[#0F172A] text-white hover:bg-[#DC2626] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {user ? 'Account' : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center p-2 text-slate-700 hover:text-[#0F172A] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`block w-full text-left px-3 py-2.5 text-sm font-medium cursor-pointer ${
                  active
                    ? 'text-[#DC2626] bg-slate-50'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleNav('signin')}
            className="block w-full text-left px-3 py-2.5 text-sm font-semibold text-white bg-[#0F172A] mt-2 cursor-pointer"
          >
            {user ? `Account (${user.displayName || 'Signed In'})` : 'Sign In'}
          </button>
        </nav>
      )}
    </header>
  );
}
