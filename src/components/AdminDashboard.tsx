import React, { useState, useEffect } from 'react';
import { Product, Order, AnalyticsData } from '../types';
import { LayoutDashboard, Package, ShoppingCart, TrendingUp, AlertTriangle, Plus, Trash2, Edit, RefreshCw } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

interface AdminDashboardProps {
  onOpenAddProduct: (product?: Product) => void;
}

const COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ec4899'];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onOpenAddProduct }) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'inventory' | 'orders'>('analytics');
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, productsRes, ordersRes] = await Promise.all([
        fetch('/api/analytics').then(r => r.json()),
        fetch('/api/products').then(r => r.json()),
        fetch('/api/orders').then(r => r.json()),
      ]);
      setAnalytics(analyticsRes);
      setProducts(productsRes);
      setOrders(ordersRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    loadData();
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    await fetch(`/api/orders/${orderId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    loadData();
  };

  if (loading && !analytics) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <div className="flex items-center space-x-2 text-indigo-400 font-semibold">
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span>Loading Admin Dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Admin Management</h1>
            <p className="text-sm text-slate-400">Real-time inventory sync, order fulfillment, and sales analytics.</p>
          </div>
          <button
            onClick={loadData}
            className="flex items-center space-x-2 px-4 py-2 bg-[#0B1120] border border-slate-800 text-slate-300 hover:bg-slate-800 rounded-xl text-sm font-semibold shadow-sm transition-all"
          >
            <RefreshCw className="w-4 h-4 text-indigo-400" />
            <span>Refresh Data</span>
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-2 mb-8 border-b border-slate-800 pb-4">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center space-x-2 ${
              activeTab === 'analytics'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                : 'bg-[#0B1120] text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Sales Analytics</span>
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center space-x-2 ${
              activeTab === 'inventory'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                : 'bg-[#0B1120] text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Inventory ({products.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center space-x-2 ${
              activeTab === 'orders'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                : 'bg-[#0B1120] text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Orders ({orders.length})</span>
          </button>
        </div>

        {/* Analytics Tab */}
        {activeTab === 'analytics' && analytics && (
          <div className="space-y-8">
            {/* Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-[#0B1120] p-6 rounded-2xl border border-slate-800 shadow-sm">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Total Revenue</div>
                <div className="text-3xl font-extrabold text-white">${analytics.totalRevenue.toFixed(2)}</div>
                <div className="text-xs text-emerald-400 font-semibold mt-2 flex items-center">↑ Real-time from Supabase</div>
              </div>
              <div className="bg-[#0B1120] p-6 rounded-2xl border border-slate-800 shadow-sm">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Total Orders</div>
                <div className="text-3xl font-extrabold text-white">{analytics.totalOrders}</div>
                <div className="text-xs text-indigo-400 font-semibold mt-2">Active store fulfillment</div>
              </div>
              <div className="bg-[#0B1120] p-6 rounded-2xl border border-slate-800 shadow-sm">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Active Products</div>
                <div className="text-3xl font-extrabold text-white">{analytics.totalProducts}</div>
                <div className="text-xs text-slate-400 mt-2">Across 5 categories</div>
              </div>
              <div className="bg-[#0B1120] p-6 rounded-2xl border border-slate-800 shadow-sm">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Low Stock Alerts</div>
                <div className={`text-3xl font-extrabold ${analytics.lowStockCount > 0 ? 'text-amber-400' : 'text-white'}`}>
                  {analytics.lowStockCount}
                </div>
                <div className="text-xs text-amber-400 font-semibold mt-2 flex items-center">
                  <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                  Requires restock
                </div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Revenue Area Chart */}
              <div className="lg:col-span-2 bg-[#0B1120] p-6 rounded-2xl border border-slate-800 shadow-sm">
                <h3 className="text-lg font-bold text-white mb-6">Revenue Trend (Last 7 Days)</h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.salesByDay}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                      <YAxis stroke="#94a3b8" fontSize={12} />
                      <Tooltip contentStyle={{ backgroundColor: '#0B1120', borderColor: '#1e293b', color: '#fff' }} />
                      <Area type="monotone" dataKey="revenue" stroke="#6366f1" fill="#312e81" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Category Breakdown Pie Chart */}
              <div className="bg-[#0B1120] p-6 rounded-2xl border border-slate-800 shadow-sm flex flex-col justify-between">
                <h3 className="text-lg font-bold text-white mb-4">Stock by Category</h3>
                <div className="h-60 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics.categoryBreakdown}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        innerRadius={45}
                        label
                      >
                        {analytics.categoryBreakdown.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#0B1120', borderColor: '#1e293b', color: '#fff' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Inventory Tab */}
        {activeTab === 'inventory' && (
          <div className="bg-[#0B1120] rounded-2xl border border-slate-800 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-white">Real-Time Inventory Catalog</h3>
                <p className="text-xs text-slate-400">Manage stock quantities and pricing synced instantly with Supabase.</p>
              </div>
              <button
                onClick={() => onOpenAddProduct()}
                className="flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-500/20 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Product</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    <th className="p-4">Product</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">SKU</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Stock Level</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm">
                  {products.map(product => {
                    const isLow = product.stock < 5;
                    return (
                      <tr key={product.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="p-4 flex items-center space-x-3">
                          <img src={product.image} alt={product.name} className="w-12 h-12 object-cover rounded-xl bg-slate-900 shrink-0" />
                          <div>
                            <div className="font-bold text-white">{product.name}</div>
                            <div className="text-xs text-slate-500">Rating: {product.rating} ★</div>
                          </div>
                        </td>
                        <td className="p-4 text-slate-300 font-medium">{product.category}</td>
                        <td className="p-4 font-mono text-xs text-slate-400">{product.sku}</td>
                        <td className="p-4 font-bold text-white">${product.price.toFixed(2)}</td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            product.stock === 0 ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                            isLow ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          }`}>
                            {product.stock} units {isLow && '⚠️ Low'}
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => onOpenAddProduct(product)}
                            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-slate-700"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4 text-indigo-400" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id)}
                            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors border border-red-500/20"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="bg-[#0B1120] rounded-2xl border border-slate-800 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-800">
              <h3 className="font-bold text-lg text-white">Customer Orders & Fulfillment</h3>
              <p className="text-xs text-slate-400">Update fulfillment status instantly.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    <th className="p-4">Order ID</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Items</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm">
                  {orders.map(order => (
                    <tr key={order.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-4 font-bold text-white">{order.id}</td>
                      <td className="p-4">
                        <div className="font-medium text-white">{order.customerName}</div>
                        <div className="text-xs text-slate-400">{order.customerEmail}</div>
                      </td>
                      <td className="p-4">
                        <div className="text-xs text-slate-300">
                          {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                        </div>
                      </td>
                      <td className="p-4 font-extrabold text-white">${order.totalAmount.toFixed(2)}</td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 rounded-lg text-xs font-semibold border border-emerald-500/20">
                          {order.paymentMethod}
                        </span>
                      </td>
                      <td className="p-4">
                        <select
                          value={order.status}
                          onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                          className="px-3 py-1.5 bg-[#020617] border border-slate-700 rounded-xl text-xs font-semibold text-slate-200 focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
