import React, { useState } from 'react';
import { Product } from '../types';
import { X, Star, ShoppingBag, ShieldCheck, Truck, RotateCcw, Check } from 'lucide-react';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 800);
  };

  const isOutOfStock = product.stock === 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0B1120] rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-800 animate-in fade-in zoom-in-95 duration-200 grid grid-cols-1 md:grid-cols-2">
        {/* Image Side */}
        <div className="relative bg-slate-900 aspect-square md:aspect-auto">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          <button
            onClick={onClose}
            className="md:hidden absolute top-4 right-4 p-2 bg-slate-900/80 backdrop-blur-md rounded-full text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Details Side */}
        <div className="p-6 sm:p-8 flex flex-col justify-between relative">
          <button
            onClick={onClose}
            className="hidden md:flex absolute top-6 right-6 p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full transition-colors border border-slate-700"
          >
            <X className="w-5 h-5" />
          </button>

          <div>
            <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2">
              {product.category} • SKU: {product.sku}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
              {product.name}
            </h2>

            <div className="flex items-center space-x-2 mb-4">
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="text-sm font-bold text-slate-200">{product.rating}</span>
              </div>
              <span className="text-slate-600">•</span>
              <span className="text-sm text-slate-400">{product.reviewsCount} customer reviews</span>
            </div>

            <div className="text-3xl font-extrabold text-white mb-6">
              ${product.price.toFixed(2)}
            </div>

            <p className="text-slate-300 text-sm leading-relaxed mb-6">
              {product.description}
            </p>

            {/* Stock indicator */}
            <div className="mb-6">
              {isOutOfStock ? (
                <span className="inline-flex items-center px-3 py-1 bg-red-500/10 text-red-400 rounded-lg text-xs font-semibold border border-red-500/20">
                  Currently Sold Out
                </span>
              ) : product.stock < 5 ? (
                <span className="inline-flex items-center px-3 py-1 bg-amber-500/10 text-amber-400 rounded-lg text-xs font-semibold border border-amber-500/20">
                  Low Stock: Only {product.stock} units remaining!
                </span>
              ) : (
                <span className="inline-flex items-center px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-lg text-xs font-semibold border border-emerald-500/20">
                  In Stock ({product.stock} available)
                </span>
              )}
            </div>
          </div>

          <div>
            {!isOutOfStock && (
              <div className="flex items-center space-x-4 mb-4">
                <span className="text-sm font-medium text-slate-300">Quantity:</span>
                <div className="flex items-center border border-slate-700 rounded-xl overflow-hidden bg-[#020617]">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1.5 text-slate-300 hover:bg-slate-800 transition-colors font-bold"
                  >
                    -
                  </button>
                  <span className="px-4 py-1.5 text-sm font-semibold text-white">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-3 py-1.5 text-slate-300 hover:bg-slate-800 transition-colors font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={handleAdd}
              disabled={isOutOfStock}
              className={`w-full py-3.5 px-6 rounded-xl font-bold text-base flex items-center justify-center space-x-2 transition-all shadow-lg ${
                added
                  ? 'bg-emerald-600 text-white'
                  : isOutOfStock
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed shadow-none'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
              }`}
            >
              {added ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>Added to Cart!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-5 h-5" />
                  <span>{isOutOfStock ? 'Sold Out' : 'Add to Cart'}</span>
                </>
              )}
            </button>

            {/* Trust assurances */}
            <div className="grid grid-cols-3 gap-2 mt-6 pt-6 border-t border-slate-800 text-center text-xs text-slate-400">
              <div className="flex flex-col items-center">
                <Truck className="w-4 h-4 text-indigo-400 mb-1" />
                <span>Free Shipping</span>
              </div>
              <div className="flex flex-col items-center">
                <ShieldCheck className="w-4 h-4 text-indigo-400 mb-1" />
                <span>Secure Checkout</span>
              </div>
              <div className="flex flex-col items-center">
                <RotateCcw className="w-4 h-4 text-indigo-400 mb-1" />
                <span>30-Day Returns</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
