import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Mail, Calendar, ShoppingBag } from 'lucide-react';

interface CustomersProps {
  activeTab: string;
}

export function Customers({ activeTab }: CustomersProps) {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('profiles')
      .select('*, orders(count)')
      .order('created_at', { ascending: false });
    if (data) setCustomers(data);
    setLoading(false);
  };

  const toggleBlock = async (userId: string, currentStatus: boolean) => {
    await supabase
      .from('profiles')
      .update({ blocked: !currentStatus })
      .eq('id', userId);
    loadCustomers();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {customers.map((customer) => (
          <div key={customer.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">{customer.full_name || 'No Name'}</h3>
                <span className={`inline-block px-2 py-1 text-xs rounded-full mt-2 ${
                  customer.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                }`}>
                  {customer.role}
                </span>
              </div>
              {customer.blocked && (
                <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">Blocked</span>
              )}
            </div>

            <div className="space-y-2 text-sm mb-4">
              <div className="flex items-center space-x-2 text-gray-600">
                <Mail size={16} />
                <span>{customer.email}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <Calendar size={16} />
                <span>Joined {new Date(customer.created_at).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <ShoppingBag size={16} />
                <span>0 orders</span>
              </div>
            </div>

            <div className="flex space-x-2 pt-4 border-t">
              <button className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition">
                View Profile
              </button>
              <button
                onClick={() => toggleBlock(customer.id, customer.blocked)}
                className={`flex-1 px-3 py-2 text-sm rounded-lg transition ${
                  customer.blocked
                    ? 'bg-green-50 text-green-600 hover:bg-green-100'
                    : 'bg-red-50 text-red-600 hover:bg-red-100'
                }`}
              >
                {customer.blocked ? 'Unblock' : 'Block'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
