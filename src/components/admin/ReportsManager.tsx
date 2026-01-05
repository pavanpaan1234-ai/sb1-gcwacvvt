import { useState } from 'react';
import { BarChart3, Download, Calendar, TrendingUp, DollarSign, ShoppingBag } from 'lucide-react';

export function ReportsManager() {
  const [activeTab, setActiveTab] = useState<'sales' | 'products' | 'customers'>('sales');
  const [dateRange, setDateRange] = useState('30days');

  const salesData = [
    { period: 'Jan 2024', revenue: 12500, orders: 89, avgOrder: 140.45 },
    { period: 'Feb 2024', revenue: 15200, orders: 102, avgOrder: 149.02 },
    { period: 'Mar 2024', revenue: 18900, orders: 125, avgOrder: 151.20 },
    { period: 'Apr 2024', revenue: 16800, orders: 115, avgOrder: 146.09 },
  ];

  const topProducts = [
    { name: 'Wireless Headphones', sold: 145, revenue: 14500, growth: '+12%' },
    { name: 'Smart Watch', sold: 89, revenue: 17800, growth: '+8%' },
    { name: 'Laptop Stand', sold: 234, revenue: 11700, growth: '+25%' },
    { name: 'USB-C Cable', sold: 456, revenue: 6840, growth: '+15%' },
  ];

  const customerMetrics = [
    { metric: 'New Customers', value: 234, change: '+18%', trend: 'up' },
    { metric: 'Returning Customers', value: 156, change: '+5%', trend: 'up' },
    { metric: 'Customer Lifetime Value', value: '$485', change: '+12%', trend: 'up' },
    { metric: 'Churn Rate', value: '2.3%', change: '-0.5%', trend: 'down' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
        <p className="text-gray-600">Track performance and gain insights into your business</p>
      </div>

      {/* Report Controls */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <Calendar className="text-gray-400" size={20} />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="7days">Last 7 days</option>
              <option value="30days">Last 30 days</option>
              <option value="90days">Last 90 days</option>
              <option value="1year">Last year</option>
            </select>
          </div>
          <div className="flex space-x-2">
            <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
              <Download size={16} />
              <span>Export CSV</span>
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
              <Download size={16} />
              <span>Export PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="border-b">
          <div className="flex">
            <button
              onClick={() => setActiveTab('sales')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'sales'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <DollarSign size={20} />
              <span>Sales Report</span>
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'products'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <BarChart3 size={20} />
              <span>Product Performance</span>
            </button>
            <button
              onClick={() => setActiveTab('customers')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'customers'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <ShoppingBag size={20} />
              <span>Customer Report</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'sales' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Sales Performance</h3>
              
              {/* Sales Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
                  <h4 className="text-sm font-medium opacity-90">Total Revenue</h4>
                  <p className="text-3xl font-bold mt-2">$63,400</p>
                  <p className="text-sm opacity-90 mt-1">+15.3% from last period</p>
                </div>
                <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
                  <h4 className="text-sm font-medium opacity-90">Total Orders</h4>
                  <p className="text-3xl font-bold mt-2">431</p>
                  <p className="text-sm opacity-90 mt-1">+8.7% from last period</p>
                </div>
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white">
                  <h4 className="text-sm font-medium opacity-90">Average Order Value</h4>
                  <p className="text-3xl font-bold mt-2">$147.10</p>
                  <p className="text-sm opacity-90 mt-1">+6.2% from last period</p>
                </div>
              </div>

              {/* Sales Chart */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h4 className="font-semibold text-gray-900 mb-4">Revenue Trend</h4>
                <div className="h-64 flex items-end justify-between space-x-2">
                  {salesData.map((data, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div
                        className="w-full bg-blue-500 rounded-t"
                        style={{ height: `${(data.revenue / 20000) * 100}%` }}
                      ></div>
                      <p className="text-xs text-gray-600 mt-2">{data.period}</p>
                      <p className="text-sm font-semibold text-gray-900">${data.revenue.toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sales Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Period</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Revenue</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Orders</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Avg Order Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {salesData.map((data, index) => (
                      <tr key={index} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium text-gray-900">{data.period}</td>
                        <td className="py-3 px-4 text-gray-900">${data.revenue.toLocaleString()}</td>
                        <td className="py-3 px-4 text-gray-900">{data.orders}</td>
                        <td className="py-3 px-4 text-gray-900">${data.avgOrder.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Product Performance</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Product Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Units Sold</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Revenue</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Growth</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.map((product, index) => (
                      <tr key={index} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium text-gray-900">{product.name}</td>
                        <td className="py-3 px-4 text-gray-900">{product.sold}</td>
                        <td className="py-3 px-4 text-gray-900">${product.revenue.toLocaleString()}</td>
                        <td className="py-3 px-4">
                          <span className="text-green-600 font-medium">{product.growth}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'customers' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Customer Analytics</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {customerMetrics.map((metric, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">{metric.metric}</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">{metric.value}</p>
                      </div>
                      <div className="flex items-center space-x-1">
                        <TrendingUp 
                          className={metric.trend === 'up' ? 'text-green-600' : 'text-red-600'} 
                          size={20} 
                        />
                        <span className={`text-sm font-medium ${
                          metric.trend === 'up' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {metric.change}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}