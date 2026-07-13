import React, { useState } from 'react';
import { CartItem, Order } from '../types';
import { X, ShieldCheck, CreditCard, Lock, CheckCircle, Truck, Building } from 'lucide-react';

interface CheckoutModalProps {
  cart: CartItem[];
  onClose: () => void;
  onOrderCompleted: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  cart,
  onClose,
  onOrderCompleted,
}) => {
  const [step, setStep] = useState<'shipping' | 'payment' | 'success'>('shipping');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    customerName: 'Alex Mercer',
    customerEmail: 'alex.mercer@example.com',
    street: '742 Evergreen Terrace',
    city: 'Springfield',
    state: 'OR',
    zip: '97477',
    country: 'United States',
    paymentMethod: 'Credit Card',
    cardNumber: '4242 •••• •••• 4242',
    cardExp: '12/28',
    cardCvc: '921'
  });

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shipping = subtotal > 100 ? 0 : 15.00;
  const tax = subtotal * 0.08;
  const totalAmount = subtotal + (subtotal > 0 ? shipping : 0) + tax;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Create Payment Intent on Server
      const paymentRes = await fetch('/api/payments/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: totalAmount })
      });
      const paymentData = await paymentRes.json();
      if (paymentData.error) throw new Error(paymentData.error);

      // 2. Create Order on Server (triggers real-time inventory deduction)
      const orderPayload = {
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        shippingAddress: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          zip: formData.zip,
          country: formData.country
        },
        items: cart.map(i => ({
          productId: i.product.id,
          name: i.product.name,
          price: i.product.price,
          quantity: i.quantity,
          image: i.product.image
        })),
        totalAmount,
        paymentMethod: formData.paymentMethod
      };

      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || 'Failed to complete order');

      setCompletedOrder(orderData);
      onOrderCompleted(orderData);
      setStep('success');
    } catch (err: any) {
      setError(err.message || 'Payment processing failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0B1120] rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-800 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
            <h2 className="font-bold text-lg text-white">Secure Checkout</h2>
          </div>
          {step !== 'success' && (
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">
              {error}
            </div>
          )}

          {step === 'shipping' && (
            <form onSubmit={(e) => { e.preventDefault(); setStep('payment'); }} className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Contact Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                    <input
                      type="text"
                      name="customerName"
                      required
                      value={formData.customerName}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 bg-[#020617] border border-slate-800 rounded-xl text-sm text-slate-100 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                    <input
                      type="email"
                      name="customerEmail"
                      required
                      value={formData.customerEmail}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 bg-[#020617] border border-slate-800 rounded-xl text-sm text-slate-100 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Shipping Address</h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Street Address</label>
                  <input
                    type="text"
                    name="street"
                    required
                    value={formData.street}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-[#020617] border border-slate-800 rounded-xl text-sm text-slate-100 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">City</label>
                    <input
                      type="text"
                      name="city"
                      required
                      value={formData.city}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 bg-[#020617] border border-slate-800 rounded-xl text-sm text-slate-100 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">State / Province</label>
                    <input
                      type="text"
                      name="state"
                      required
                      value={formData.state}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 bg-[#020617] border border-slate-800 rounded-xl text-sm text-slate-100 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">ZIP / Postal Code</label>
                    <input
                      type="text"
                      name="zip"
                      required
                      value={formData.zip}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 bg-[#020617] border border-slate-800 rounded-xl text-sm text-slate-100 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-slate-800">
                <div className="text-sm font-medium text-slate-300">
                  Total: <span className="font-extrabold text-white">${totalAmount.toFixed(2)}</span>
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition-all text-sm"
                >
                  Continue to Payment
                </button>
              </div>
            </form>
          )}

          {step === 'payment' && (
            <form onSubmit={handleProcessPayment} className="space-y-6">
              <div className="p-4 bg-[#020617] rounded-2xl border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">Amount to Pay</div>
                  <div className="text-xl font-extrabold text-white">${totalAmount.toFixed(2)}</div>
                </div>
                <div className="flex items-center space-x-1 text-emerald-400 text-xs font-semibold">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Stripe Secure SSL</span>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Payment Method</h3>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, paymentMethod: 'Credit Card' })}
                    className={`p-4 rounded-xl border text-left font-semibold text-sm transition-all flex items-center space-x-3 ${
                      formData.paymentMethod === 'Credit Card'
                        ? 'border-indigo-500 bg-indigo-500/10 text-white'
                        : 'border-slate-800 text-slate-300 hover:bg-slate-800/50'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-indigo-400" />
                    <span>Credit Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, paymentMethod: 'Apple Pay' })}
                    className={`p-4 rounded-xl border text-left font-semibold text-sm transition-all flex items-center space-x-3 ${
                      formData.paymentMethod === 'Apple Pay'
                        ? 'border-indigo-500 bg-indigo-500/10 text-white'
                        : 'border-slate-800 text-slate-300 hover:bg-slate-800/50'
                    }`}
                  >
                    <Building className="w-5 h-5 text-slate-300" />
                    <span>Apple / Google Pay</span>
                  </button>
                </div>
              </div>

              {formData.paymentMethod === 'Credit Card' && (
                <div className="space-y-4 bg-[#020617] p-4 rounded-2xl border border-slate-800">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Card Number</label>
                    <input
                      type="text"
                      name="cardNumber"
                      required
                      value={formData.cardNumber}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm font-mono text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Expiration</label>
                      <input
                        type="text"
                        name="cardExp"
                        required
                        value={formData.cardExp}
                        onChange={handleChange}
                        className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">CVC / CVV</label>
                      <input
                        type="text"
                        name="cardCvc"
                        required
                        value={formData.cardCvc}
                        onChange={handleChange}
                        className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm font-mono text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4 flex items-center justify-between border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setStep('shipping')}
                  className="px-4 py-2.5 text-sm font-medium text-slate-400 hover:text-white"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition-all text-sm flex items-center space-x-2"
                >
                  {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                  <span>Pay ${totalAmount.toFixed(2)}</span>
                </button>
              </div>
            </form>
          )}

          {step === 'success' && completedOrder && (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-400 mx-auto mb-4 border border-emerald-500/20">
                <CheckCircle className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-extrabold text-white mb-2">Order Confirmed!</h3>
              <p className="text-sm text-slate-400 mb-6">
                Thank you for your purchase. Order <span className="font-bold text-slate-200">{completedOrder.id}</span> has been placed successfully and inventory updated in real-time.
              </p>

              <div className="bg-[#020617] p-4 rounded-2xl border border-slate-800 text-left text-xs space-y-2 mb-8">
                <div className="flex justify-between font-bold text-slate-200 pb-2 border-b border-slate-800">
                  <span>Shipping To:</span>
                  <span>{completedOrder.customerName}</span>
                </div>
                <div className="text-slate-400">
                  {completedOrder.shippingAddress.street}, {completedOrder.shippingAddress.city}, {completedOrder.shippingAddress.state} {completedOrder.shippingAddress.zip}
                </div>
                <div className="flex justify-between font-bold text-white pt-2 border-t border-slate-800">
                  <span>Total Paid ({completedOrder.paymentMethod}):</span>
                  <span>${completedOrder.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all text-sm border border-slate-700"
              >
                Return to Storefront
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
