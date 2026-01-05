import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';

interface Stats {
  totalSales: number;
  todaySales: number;
  totalOrders: number;
  pendingOrders: number;
  totalCustomers: number;
  lowStockProducts: number;
}

export function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalSales: 0,
    todaySales: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalCustomers: 0,
    lowStockProducts: 0
  });
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [ordersData, customersData, productsData] = await Promise.all([
      supabase.from('orders').select('total, status, created_at, customer_name, customer_email'),
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('products').select('id, name, stock, price, image_url').order('stock', { ascending: true })
    ]);

    if (ordersData.data) {
      const totalSales = ordersData.data.reduce((sum, order) => sum + Number(order.total), 0);
      const todaySales = ordersData.data
        .filter(order => new Date(order.created_at) >= today)
        .reduce((sum, order) => sum + Number(order.total), 0);
      const pendingOrders = ordersData.data.filter(order => order.status === 'pending').length;

      setStats({
        totalSales,
        todaySales,
        totalOrders: ordersData.data.length,
        pendingOrders,
        totalCustomers: customersData.count || 0,
        lowStockProducts: productsData.data?.filter(p => p.stock < 10).length || 0
      });

      setRecentOrders(ordersData.data.slice(0, 5));
    }

    if (productsData.data) {
      setTopProducts(productsData.data.slice(0, 5));
    }

    setLoading(false);
  };

  const StatCard = ({ title, value, icon: Icon, color, subtitle }: any) => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon size={24} className="text-white" />
        </div>
      </div>
      <h3 className="text-gray-600 text-sm font-medium mb-1">{title}</h3>
      <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
      {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Sales"
          value={`$${stats.totalSales.toFixed(2)}`}
          subtitle={`Today: $${stats.todaySales.toFixed(2)}`}
          icon={DollarSign}
          color="bg-green-500"
        />
        <StatCard
          title="Total Orders"
          value={stats.totalOrders}
          subtitle={`${stats.pendingOrders} pending`}
          icon={ShoppingBag}
          color="bg-blue-500"
        />
        <StatCard
          title="Total Customers"
          value={stats.totalCustomers}
          icon={Users}
          color="bg-purple-500"
        />
        <StatCard
          title="Low Stock Alerts"
          value={stats.lowStockProducts}
          subtitle="Products below 10 units"
          icon={AlertTriangle}
          color="bg-red-500"
        />
        <StatCard
          title="Pending Orders"
          value={stats.pendingOrders}
          subtitle="Requires attention"
          icon={Package}
          color="bg-orange-500"
        />
        <StatCard
          title="Revenue Trend"
          value="+12%"
          subtitle="vs last month"
          icon={TrendingUp}
          color="bg-teal-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Orders</h2>
          <div className="space-y-4">
            {recentOrders.map((order, index) => (
              <div key={index} className="flex items-center justify-between py-3 border-b last:border-0">
                <div>
                  <p className="font-medium text-gray-900">{order.customer_name}</p>
                  <p className="text-sm text-gray-500">{order.customer_email}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">${Number(order.total).toFixed(2)}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                    order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Low Stock Products</h2>
          <div className="space-y-4">
            {topProducts.map((product) => (
              <div key={product.id} className="flex items-center justify-between py-3 border-b last:border-0">
                <div className="flex items-center space-x-3">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-12 h-12 object-cover rounded"
                  />
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-500">${Number(product.price).toFixed(2)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${
                    product.stock < 5 ? 'text-red-600' :
                    product.stock < 10 ? 'text-orange-600' :
                    'text-gray-900'
                  }`}>
                    {product.stock} units
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
