import { useState } from 'react';
import { Megaphone, Tag, Gift, Zap, Mail, MessageSquare } from 'lucide-react';

export function MarketingManager() {
  const [activeTab, setActiveTab] = useState<'coupons' | 'campaigns' | 'notifications'>('coupons');

  const coupons = [
    { id: 1, code: 'WELCOME10', discount: '10%', type: 'Percentage', usage: 45, limit: 100, expires: '2024-12-31' },
    { id: 2, code: 'SAVE20', discount: '$20', type: 'Fixed', usage: 23, limit: 50, expires: '2024-11-30' },
    { id: 3, code: 'FREESHIP', discount: 'Free Shipping', type: 'Shipping', usage: 78, limit: 200, expires: '2024-12-15' },
  ];

  const campaigns = [
    { id: 1, name: 'Black Friday Sale', type: 'Flash Sale', status: 'Active', reach: 1250, conversions: 89 },
    { id: 2, name: 'New Customer Welcome', type: 'Email Campaign', status: 'Scheduled', reach: 500, conversions: 0 },
    { id: 3, name: 'Abandoned Cart Recovery', type: 'Automated', status: 'Active', reach: 320, conversions: 45 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Marketing & Promotions</h1>
        <p className="text-gray-600">Manage coupons, campaigns, and customer communications</p>
      </div>

      {/* Marketing Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Campaigns</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">3</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <Megaphone className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Coupons</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{coupons.length}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <Tag className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Email Subscribers</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">1,847</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <Mail className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">3.2%</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <Zap className="text-orange-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="border-b">
          <div className="flex">
            <button
              onClick={() => setActiveTab('coupons')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'coupons'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Tag size={20} />
              <span>Coupons & Discounts</span>
            </button>
            <button
              onClick={() => setActiveTab('campaigns')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'campaigns'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Megaphone size={20} />
              <span>Campaigns</span>
            </button>
            <button
              onClick={() => setActiveTab('notifications')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'notifications'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <MessageSquare size={20} />
              <span>Notifications</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'coupons' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Coupons & Discounts</h3>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                  Create Coupon
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Coupon Code</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Discount</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Type</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Usage</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Expires</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coupons.map((coupon) => (
                      <tr key={coupon.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <span className="font-mono bg-gray-100 px-2 py-1 rounded text-sm">
                            {coupon.code}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium text-gray-900">{coupon.discount}</td>
                        <td className="py-3 px-4 text-gray-600">{coupon.type}</td>
                        <td className="py-3 px-4 text-gray-600">
                          {coupon.usage}/{coupon.limit}
                        </td>
                        <td className="py-3 px-4 text-gray-600">{coupon.expires}</td>
                        <td className="py-3 px-4">
                          <div className="flex justify-end space-x-2">
                            <button className="text-blue-600 hover:text-blue-700 text-sm">Edit</button>
                            <button className="text-red-600 hover:text-red-700 text-sm">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'campaigns' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Marketing Campaigns</h3>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                  Create Campaign
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Campaign Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Type</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Reach</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Conversions</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaigns.map((campaign) => (
                      <tr key={campaign.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium text-gray-900">{campaign.name}</td>
                        <td className="py-3 px-4 text-gray-600">{campaign.type}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            campaign.status === 'Active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {campaign.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-600">{campaign.reach.toLocaleString()}</td>
                        <td className="py-3 px-4 text-gray-600">{campaign.conversions}</td>
                        <td className="py-3 px-4">
                          <div className="flex justify-end space-x-2">
                            <button className="text-blue-600 hover:text-blue-700 text-sm">View</button>
                            <button className="text-gray-600 hover:text-gray-700 text-sm">Edit</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Notification Settings</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Email Notifications</h4>
                  <div className="space-y-3">
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" defaultChecked />
                      <span className="text-sm text-gray-700">Order confirmation emails</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" defaultChecked />
                      <span className="text-sm text-gray-700">Shipping notifications</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm text-gray-700">Abandoned cart reminders</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm text-gray-700">Promotional emails</span>
                    </label>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">WhatsApp Notifications</h4>
                  <div className="space-y-3">
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm text-gray-700">Order status updates</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm text-gray-700">Delivery notifications</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm text-gray-700">Payment confirmations</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}