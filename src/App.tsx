import React, { useState, useEffect } from 'react';
import { Product, CartItem, Order } from './types';
import { Navbar } from './components/Navbar';
import { Storefront } from './components/Storefront';
import { AdminDashboard } from './components/AdminDashboard';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderHistoryModal } from './components/OrderHistoryModal';
import { AddProductModal } from './components/AddProductModal';
import { AiAssistantModal } from './components/AiAssistantModal';
import { AdminLoginModal } from './components/AdminLoginModal';

export default function App() {
  const [currentView, setCurrentView] = useState<'storefront' | 'admin'>('storefront');
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  
  // Modals
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrderHistoryOpen, setIsOrderHistoryOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  
  // Admin Product Modal
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error('Failed to fetch products:', err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (currentView === 'storefront') {
      fetchProducts();
    }
  }, [currentView]);

  const handleAddToCart = (product: Product, quantity: number = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(product.stock, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveCartItem(productId);
      return;
    }
    setCart(prev =>
      prev.map(item => (item.product.id === productId ? { ...item, quantity } : item))
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleOrderCompleted = (_order: Order) => {
    setCart([]);
    fetchProducts();
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#020617] font-sans text-slate-100 selection:bg-indigo-500 selection:text-white">
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        cartCount={cartCount}
        setIsCartOpen={setIsCartOpen}
        setIsOrderHistoryOpen={setIsOrderHistoryOpen}
        setIsAiOpen={setIsAiOpen}
        onAdminClick={() => {
          if (isAdminAuthenticated) {
            setCurrentView('admin');
          } else {
            setIsAdminLoginOpen(true);
          }
        }}
      />

      {currentView === 'storefront' ? (
        <Storefront
          products={products}
          onSelectProduct={(p) => setSelectedProduct(p)}
          onAddToCart={(p) => handleAddToCart(p, 1)}
          onOpenAi={() => setIsAiOpen(true)}
        />
      ) : (
        <AdminDashboard
          onOpenAddProduct={(prod) => {
            setProductToEdit(prod || null);
            setIsAddProductOpen(true);
          }}
        />
      )}

      {/* Modals & Drawers */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {isCheckoutOpen && (
        <CheckoutModal
          cart={cart}
          onClose={() => setIsCheckoutOpen(false)}
          onOrderCompleted={handleOrderCompleted}
        />
      )}

      {isOrderHistoryOpen && (
        <OrderHistoryModal onClose={() => setIsOrderHistoryOpen(false)} />
      )}

      {isAiOpen && (
        <AiAssistantModal onClose={() => setIsAiOpen(false)} />
      )}

      {isAdminLoginOpen && (
        <AdminLoginModal
          onClose={() => setIsAdminLoginOpen(false)}
          onSuccess={() => {
            setIsAdminAuthenticated(true);
            setIsAdminLoginOpen(false);
            setCurrentView('admin');
          }}
        />
      )}

      {isAddProductOpen && (
        <AddProductModal
          productToEdit={productToEdit}
          onClose={() => {
            setIsAddProductOpen(false);
            setProductToEdit(null);
          }}
          onSave={fetchProducts}
        />
      )}
    </div>
  );
}
