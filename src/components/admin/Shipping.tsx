import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Edit, Trash2, MapPin, DollarSign } from 'lucide-react';

interface ShippingProps {
  activeTab: string;
}

export function Shipping({ activeTab }: ShippingProps) {
  const [zones, setZones] = useState<any[]>([]);
  const [rates, setRates] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    if (activeTab === 'shipping-zones' || activeTab === 'shipping') {
      const { data } = await supabase.from('shipping_zones').select('*').order('name');
      if (data) setZones(data);
    } else if (activeTab === 'shipping-rates') {
      const { data } = await supabase
        .from('shipping_rates')
        .select('*, shipping_zones(name)')
        .order('name');
      if (data) setRates(data);
    }
    setLoading(false);
  };

  const deleteZone = async (id: string) => {
    if (confirm('Delete this shipping zone?')) {
      await supabase.from('shipping_zones').delete().eq('id', id);
      loadData();
    }
  };

  const deleteRate = async (id: string) => {
    if (confirm('Delete this shipping rate?')) {
      await supabase.from('shipping_rates').delete().eq('id', id);
      loadData();
    }
  };

  const toggleActive = async (table: string, id: string, currentStatus: boolean) => {
    await supabase.from(table).update({ is_active: !currentStatus }).eq('id', id);
    loadData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const renderZones = () => (
    <div className="space-y-4">
      <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
        <Plus size={20} />
        <span>Add Shipping Zone</span>
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {zones.map((zone) => (
          <div key={zone.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-2">
                <MapPin className="text-blue-600" size={24} />
                <div>
                  <h3 className="font-bold text-gray-900">{zone.name}</h3>
                  <span className={`inline-block px-2 py-1 text-xs rounded-full mt-1 ${
                    zone.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {zone.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm mb-4">
              <div>
                <span className="text-gray-600">Countries:</span>
                <p className="font-medium text-gray-900">{zone.countries?.join(', ')}</p>
              </div>
              {zone.states && zone.states.length > 0 && (
                <div>
                  <span className="text-gray-600">States:</span>
                  <p className="font-medium text-gray-900">{zone.states.join(', ')}</p>
                </div>
              )}
            </div>

            <div className="flex space-x-2 pt-4 border-t">
              <button
                onClick={() => toggleActive('shipping_zones', zone.id, zone.is_active)}
                className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition"
              >
                {zone.is_active ? 'Deactivate' : 'Activate'}
              </button>
              <button
                onClick={() => deleteZone(zone.id)}
                className="flex-1 px-3 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderRates = () => (
    <div className="space-y-4">
      <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
        <Plus size={20} />
        <span>Add Shipping Rate</span>
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Name</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Zone</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Type</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Rate</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Min Order</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rates.map((rate) => (
              <tr key={rate.id} className="border-t hover:bg-gray-50">
                <td className="py-4 px-4 font-medium text-gray-900">{rate.name}</td>
                <td className="py-4 px-4 text-gray-700">{rate.shipping_zones?.name}</td>
                <td className="py-4 px-4">
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full capitalize">
                    {rate.type.replace('_', ' ')}
                  </span>
                </td>
                <td className="py-4 px-4 font-medium text-gray-900">
                  ${Number(rate.rate).toFixed(2)}
                </td>
                <td className="py-4 px-4 text-gray-700">
                  ${Number(rate.min_order_amount || 0).toFixed(2)}
                </td>
                <td className="py-4 px-4">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    rate.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {rate.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="py-4 px-4">
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => toggleActive('shipping_rates', rate.id, rate.is_active)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded transition"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => deleteRate(rate.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="p-6">
      {(activeTab === 'shipping-zones' || activeTab === 'shipping') && renderZones()}
      {activeTab === 'shipping-rates' && renderRates()}
    </div>
  );
}
