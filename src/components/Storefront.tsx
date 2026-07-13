import React, { useState, useMemo } from 'react';
import { Product } from '../types';
import { Search, SlidersHorizontal, Star, ShoppingBag, Eye, ShieldCheck, Zap, Truck, RotateCcw } from 'lucide-react';

interface StorefrontProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onOpenAi: () => void;
}

export const Storefront: React.FC<StorefrontProps> = ({
  products,
  onSelectProduct,
  onAddToCart,
  onOpenAi,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  const categories = useMemo(() => {
    const cats = ['All', ...new Set(products.map(p => p.category))];
    return cats;
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products
      .filter(p => {
        const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              p.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [products, searchQuery, selectedCategory, sortBy]);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 pb-20">
      {/* Hero Banner */}
      <div className="bg-[#0B1120] text-white relative overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative z-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center space-x-2 px-3 py-1 bg-indigo-500/10 text-indigo-400 rounded-full text-xs font-semibold uppercase tracking-wider mb-6 border border-indigo-500/20">
              <Zap className="w-3.5 h-3.5" />
              <span>Next-Gen Commerce & Real-Time Sync</span>
            </span>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6">
              Precision Crafted <span className="text-indigo-400">Essentials.</span>
            </h1>
            <p className="text-lg text-slate-300 mb-8 leading-relaxed">
              Explore high-performance gear, curated homeware, and cutting-edge electronics with instant Supabase inventory synchronization and secure Stripe checkout.
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => {
                  const el = document.getElementById('catalog');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/30 transition-all"
              >
                Explore Catalog
              </button>
              <button
                onClick={onOpenAi}
                className="px-6 py-3.5 bg-slate-800/80 hover:bg-slate-800 text-white font-semibold rounded-xl backdrop-blur-md transition-all border border-slate-700 flex items-center space-x-2"
              >
                <span>Ask AI Shopping Guide</span>
              </button>
            </div>
          </div>
        </div>

        {/* Feature badges bar */}
        <div className="border-t border-slate-800 bg-[#020617]/50 backdrop-blur">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs sm:text-sm text-slate-300">
            <div className="flex items-center space-x-3">
              <Truck className="w-5 h-5 text-indigo-400 shrink-0" />
              <span>Free Express Worldwide Shipping</span>
            </div>
            <div className="flex items-center space-x-3">
              <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0" />
              <span>Secure Encrypted Payments</span>
            </div>
            <div className="flex items-center space-x-3">
              <RotateCcw className="w-5 h-5 text-indigo-400 shrink-0" />
              <span>30-Day Hassle-Free Returns</span>
            </div>
            <div className="flex items-center space-x-3">
              <Zap className="w-5 h-5 text-indigo-400 shrink-0" />
              <span>Real-Time Inventory Tracking</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Catalog Section */}
      <div id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {/* Search & Filters Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-[#0B1120] p-4 rounded-2xl shadow-sm border border-slate-800">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search products by name or features..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-[#020617] border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
            />
          </div>

          {/* Sort Selector */}
          <div className="flex items-center space-x-3 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-slate-400" />
            <span className="text-sm font-medium text-slate-300 hidden sm:inline">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="py-2.5 px-3 bg-[#020617] border border-slate-800 rounded-xl text-sm font-medium text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="featured" className="bg-[#0B1120]">Featured First</option>
              <option value="price-asc" className="bg-[#0B1120]">Price: Low to High</option>
              <option value="price-desc" className="bg-[#0B1120]">Price: High to Low</option>
              <option value="rating" className="bg-[#0B1120]">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all shadow-sm ${
                selectedCategory === category
                  ? 'bg-indigo-600 text-white shadow-indigo-500/20'
                  : 'bg-[#0B1120] text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-[#0B1120] rounded-3xl border border-slate-800">
            <ShoppingBag className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-200 mb-1">No products found</h3>
            <p className="text-sm text-slate-400">Try adjusting your search or category filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const isOutOfStock = product.stock === 0;
              const isLowStock = product.stock > 0 && product.stock < 5;

              return (
                <div
                  key={product.id}
                  className="group bg-[#0B1120] rounded-2xl border border-slate-800 overflow-hidden shadow-sm hover:border-slate-700 hover:shadow-xl transition-all duration-300 flex flex-col"
                >
                  {/* Image Container */}
                  <div className="relative aspect-square overflow-hidden bg-slate-900 cursor-pointer" onClick={() => onSelectProduct(product)}>
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    
                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1">
                      {product.featured && (
                        <span className="px-2.5 py-1 bg-indigo-600 text-white text-xs font-semibold rounded-lg shadow-sm">
                          Featured
                        </span>
                      )}
                      {isOutOfStock ? (
                        <span className="px-2.5 py-1 bg-red-600 text-white text-xs font-semibold rounded-lg shadow-sm">
                          Out of Stock
                        </span>
                      ) : isLowStock ? (
                        <span className="px-2.5 py-1 bg-amber-500 text-white text-xs font-semibold rounded-lg shadow-sm">
                          Only {product.stock} left
                        </span>
                      ) : null}
                    </div>

                    {/* Quick view button */}
                    <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="px-4 py-2 bg-slate-900/90 text-white text-xs font-bold rounded-xl shadow-lg border border-slate-700 flex items-center space-x-1.5 backdrop-blur-md">
                        <Eye className="w-4 h-4 text-indigo-400" />
                        <span>Quick View</span>
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-1">
                        {product.category}
                      </div>
                      <h3
                        onClick={() => onSelectProduct(product)}
                        className="font-bold text-slate-100 text-base mb-1 line-clamp-1 cursor-pointer hover:text-indigo-400 transition-colors"
                      >
                        {product.name}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2 mb-4">
                        {product.description}
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                          <span className="text-sm font-bold text-slate-200">{product.rating}</span>
                          <span className="text-xs text-slate-500">({product.reviewsCount})</span>
                        </div>
                        <div className="text-lg font-extrabold text-white">
                          ${product.price.toFixed(2)}
                        </div>
                      </div>

                      <button
                        onClick={() => onAddToCart(product)}
                        disabled={isOutOfStock}
                        className={`w-full py-2.5 px-4 rounded-xl font-semibold text-sm flex items-center justify-center space-x-2 transition-all ${
                          isOutOfStock
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20'
                        }`}
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>{isOutOfStock ? 'Sold Out' : 'Add to Cart'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
