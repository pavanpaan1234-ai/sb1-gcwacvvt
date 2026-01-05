import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { TrendingUp, ShoppingBag, DollarSign, Users, Download } from 'lucide-react';

export function Reports() {
  const [stats, setStats] = useState<any>({
    totalSales: 0,
    totalOrders: 0,
    totalCustomers: 0,
    averageOrderValue: 0
  });
  const [salesData, setSalesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadReportData();
  }, []);

  const loadReportData = async () => {
    setLoading(true);

    const [ordersData, customersData] = await Promise.all([
      supabase.from('orders').select('total, created_at, status'),
      supabase.from('profiles').select('id', { count: 'exact', head: true })
    ]);

    if (ordersData.data) {
      const totalSales = ordersData.data.reduce((sum, order) => sum + Number(order.total), 0);
      const totalOrders = ordersData.data.length;
      const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

      setStats({
        totalSales,
        totalOrders,
        totalCustomers: customersData.count || 0,
        averageOrderValue
      });

      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        return date.toISOString().split('T')[0];
      }).reverse();

      const salesByDay = last7Days.map(day => {
        const daySales = ordersData.data
          .filter(order => order.created_at.startsWith(day))
          .reduce((sum, order) => sum + Number(order.total), 0);
        return { date: day, sales: daySales };
      });

      setSalesData(salesByDay);
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Reports & Analytics</h2>
        <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
          <Download size={20} />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <DollarSign className="text-green-600" size={24} />
            <TrendingUp className="text-green-600" size={20} />
          </div>
          <p className="text-gray-600 text-sm">Total Sales</p>
          <p className="text-3xl font-bold text-gray-900">${stats.totalSales.toFixed(2)}</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <ShoppingBag className="text-blue-600" size={24} />
          </div>
          <p className="text-gray-600 text-sm">Total Orders</p>
          <p className="text-3xl font-bold text-gray-900">{stats.totalOrders}</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <Users className="text-purple-600" size={24} />
          </div>
          <p className="text-gray-600 text-sm">Total Customers</p>
          <p className="text-3xl font-bold text-gray-900">{stats.totalCustomers}</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <DollarSign className="text-orange-600" size={24} />
          </div>
          <p className="text-gray-600 text-sm">Avg Order Value</p>
          <p className="text-3xl font-bold text-gray-900">${stats.averageOrderValue.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-900 mb-6">Sales Trend (Last 7 Days)</h3>
        <div className="space-y-4">
          {salesData.map((day, index) => {
            const maxSales = Math.max(...salesData.map(d => d.sales), 1);
            const percentage = (day.sales / maxSales) * 100;

            return (
              <div key={index}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">
                    {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </span>
                  <span className="text-sm font-medium text-gray-900">${day.sales.toFixed(2)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
