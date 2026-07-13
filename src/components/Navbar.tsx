import React from 'react';
import { ShoppingBag, ShieldCheck, Sparkles, Package, LayoutDashboard, Store, Clock } from 'lucide-react';

interface NavbarProps {
  currentView: 'storefront' | 'admin';
  setCurrentView: (view: 'storefront' | 'admin') => void;
  cartCount: number;
  setIsCartOpen: (open: boolean) => void;
  setIsOrderHistoryOpen: (open: boolean) => void;
  setIsAiOpen: (open: boolean) => void;
  onAdminClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  cartCount,
  setIsCartOpen,
  setIsOrderHistoryOpen,
  setIsAiOpen,
  onAdminClick,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#0B1120]/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentView('storefront')}>
          <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 font-bold text-xl tracking-tight">
            N
          </div>
          <div>
            <span className="font-bold text-xl tracking-tight text-white">NexusStore</span>
            <span className="hidden sm:inline-block ml-2 px-2.5 py-0.5 text-xs font-medium bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20">
              Live Inventory
            </span>
          </div>
        </div>

        {/* Navigation & Actions */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          {currentView === 'storefront' ? (
            <>
              <button
                onClick={() => setIsAiOpen(true)}
                className="hidden md:flex items-center space-x-1.5 px-3.5 py-2 text-xs font-medium text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg transition-colors border border-indigo-500/20"
              >
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>AI Assistant</span>
              </button>

              <button
                onClick={() => setIsOrderHistoryOpen(true)}
                className="flex items-center space-x-1.5 px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-lg transition-colors"
                title="My Orders"
              >
                <Clock className="w-4 h-4 text-slate-400" />
                <span className="hidden sm:inline">Orders</span>
              </button>

              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2.5 text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-xl transition-colors border border-slate-800 bg-[#020617]"
                aria-label="Shopping Cart"
              >
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-indigo-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-pulse">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                onClick={onAdminClick}
                className="flex items-center space-x-1.5 px-3.5 py-2 text-sm font-medium text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors border border-slate-700 shadow-sm"
              >
                <LayoutDashboard className="w-4 h-4 text-indigo-400" />
                <span className="hidden sm:inline">Admin Mode</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => setCurrentView('storefront')}
              className="flex items-center space-x-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-colors shadow-sm"
            >
              <Store className="w-4 h-4" />
              <span>Back to Storefront</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
