import { useEffect, useState } from 'react';
import { Package, MapPin, Heart, Bell } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    savedAddresses: 0,
    wishlistItems: 0,
    unreadNotifications: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    const [orders, addresses, wishlist, notifications] = await Promise.all([
      supabase.from('orders').select('*', { count: 'exact' }).eq('user_id', user!.id),
      supabase.from('customer_addresses').select('*', { count: 'exact' }).eq('user_id', user!.id),
      supabase.from('wishlists').select('*', { count: 'exact' }).eq('user_id', user!.id),
      supabase.from('notifications').select('*', { count: 'exact' }).eq('user_id', user!.id).eq('read', false),
    ]);

    const pendingOrders = await supabase
      .from('orders')
      .select('*', { count: 'exact' })
      .eq('user_id', user!.id)
      .in('status', ['pending', 'processing']);

    const recentOrdersData = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false })
      .limit(5);

    setStats({
      totalOrders: orders.count || 0,
      pendingOrders: pendingOrders.count || 0,
      savedAddresses: addresses.count || 0,
      wishlistItems: wishlist.count || 0,
      unreadNotifications: notifications.count || 0,
    });

    setRecentOrders(recentOrdersData.data || []);
  };

  const statCards = [
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      icon: Package,
      color: 'blue',
    },
    {
      label: 'Pending Orders',
      value: stats.pendingOrders,
      icon: Package,
      color: 'orange',
    },
    {
      label: 'Saved Addresses',
      value: stats.savedAddresses,
      icon: MapPin,
      color: 'green',
    },
    {
      label: 'Wishlist Items',
      value: stats.wishlistItems,
      icon: Heart,
      color: 'red',
    },
    {
      label: 'Notifications',
      value: stats.unreadNotifications,
      icon: Bell,
      color: 'purple',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'shipped':
        return 'bg-indigo-100 text-indigo-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to Your Dashboard</h2>
        <p className="text-gray-600">Here's an overview of your account activity</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-2">
                <Icon className={`text-${stat.color}-600`} size={24} />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-600 mt-1">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Recent Orders</h3>
        {recentOrders.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No orders yet</p>
        ) : (
          <div className="space-y-4">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="font-semibold text-gray-900">
                      Order #{order.id.slice(0, 8).toUpperCase()}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {new Date(order.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">${order.total.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
