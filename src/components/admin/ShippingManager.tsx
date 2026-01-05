import { useState } from 'react';
import { Truck, MapPin, Package, Clock, Settings } from 'lucide-react';

export function ShippingManager() {
  const [activeTab, setActiveTab] = useState<'zones' | 'rates' | 'tracking'>('zones');

  const shippingZones = [
    { id: 1, name: 'Local Delivery', regions: ['City Center', 'Downtown'], rate: 5.00, time: '1-2 days' },
    { id: 2, name: 'Regional', regions: ['State Area'], rate: 10.00, time: '3-5 days' },
    { id: 3, name: 'National', regions: ['Nationwide'], rate: 15.00, time: '5-7 days' },
  ];

  const trackingData = [
    { orderId: '#12345', status: 'In Transit', location: 'Distribution Center', eta: '2 days' },
    { orderId: '#12346', status: 'Delivered', location: 'Customer Address', eta: 'Completed' },
    { orderId: '#12347', status: 'Processing', location: 'Warehouse', eta: '1 day' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Shipping & Delivery</h1>
        <p className="text-gray-600">Manage shipping zones, rates, and track deliveries</p>
      </div>

      {/* Shipping Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Shipments</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">24</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <Truck className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Delivered Today</p>
              <p className="text-3xl font-bold text-green-600 mt-2">12</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <Package className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Pickup</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">8</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <Clock className="text-orange-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Shipping Zones</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">{shippingZones.length}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <MapPin className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="border-b">
          <div className="flex">
            <button
              onClick={() => setActiveTab('zones')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'zones'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <MapPin size={20} />
              <span>Shipping Zones</span>
            </button>
            <button
              onClick={() => setActiveTab('rates')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'rates'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Settings size={20} />
              <span>Shipping Rates</span>
            </button>
            <button
              onClick={() => setActiveTab('tracking')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'tracking'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Truck size={20} />
              <span>Order Tracking</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'zones' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Shipping Zones</h3>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                  Add Zone
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Zone Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Regions</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Shipping Rate</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Delivery Time</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shippingZones.map((zone) => (
                      <tr key={zone.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium text-gray-900">{zone.name}</td>
                        <td className="py-3 px-4 text-gray-600">{zone.regions.join(', ')}</td>
                        <td className="py-3 px-4 text-gray-900">${zone.rate.toFixed(2)}</td>
                        <td className="py-3 px-4 text-gray-600">{zone.time}</td>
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

          {activeTab === 'rates' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Shipping Rate Configuration</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Free Shipping</h4>
                  <div className="space-y-3">
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" defaultChecked />
                      <span className="text-sm text-gray-700">Enable free shipping</span>
                    </label>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Minimum order amount
                      </label>
                      <input
                        type="number"
                        defaultValue="50"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Flat Rate Shipping</h4>
                  <div className="space-y-3">
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm text-gray-700">Enable flat rate shipping</span>
                    </label>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Flat rate amount
                      </label>
                      <input
                        type="number"
                        defaultValue="10"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tracking' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Order Tracking</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Order ID</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Current Location</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">ETA</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trackingData.map((item, index) => (
                      <tr key={index} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 font-mono text-sm text-gray-900">{item.orderId}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            item.status === 'Delivered'
                              ? 'bg-green-100 text-green-800'
                              : item.status === 'In Transit'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-600">{item.location}</td>
                        <td className="py-3 px-4 text-gray-600">{item.eta}</td>
                        <td className="py-3 px-4">
                          <div className="flex justify-end">
                            <button className="text-blue-600 hover:text-blue-700 text-sm">
                              View Details
                            </button>
                          </div>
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
    </div>
  );
}