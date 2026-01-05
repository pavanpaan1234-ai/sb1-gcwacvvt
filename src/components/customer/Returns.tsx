import { useState, useEffect } from 'react';
import { RotateCcw, Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export function Returns() {
  const { user } = useAuth();
  const [returns, setReturns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadReturns();
    }
  }, [user]);

  const loadReturns = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('returns')
      .select('*, orders(*), order_items(product_name)')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false });

    setReturns(data || []);
    setLoading(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-blue-100 text-blue-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRefundStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processed':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading returns...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <RotateCcw className="text-orange-600" size={32} />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Returns & Refunds</h2>
            <p className="text-gray-600">Track your return and refund requests</p>
          </div>
        </div>
      </div>

      {returns.length === 0 ? (
        <div className="text-center py-12">
          <RotateCcw className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-600">No return requests found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {returns.map((returnItem) => (
            <div
              key={returnItem.id}
              className="border border-gray-200 rounded-lg p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="font-bold text-gray-900">
                      Return Request #{returnItem.id.slice(0, 8).toUpperCase()}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(returnItem.status)}`}>
                      {returnItem.status.charAt(0).toUpperCase() + returnItem.status.slice(1)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Order #{returnItem.orders.id.slice(0, 8).toUpperCase()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600 mb-1">Refund Amount</p>
                  <p className="text-xl font-bold text-gray-900">${returnItem.refund_amount?.toFixed(2) || '0.00'}</p>
                  {returnItem.refund_amount > 0 && (
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRefundStatusColor(returnItem.refund_status)}`}>
                      {returnItem.refund_status.charAt(0).toUpperCase() + returnItem.refund_status.slice(1)}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                <div>
                  <p className="text-gray-600">Product</p>
                  <p className="font-medium">{returnItem.order_items.product_name}</p>
                </div>
                <div>
                  <p className="text-gray-600">Return Type</p>
                  <p className="font-medium">
                    {returnItem.type === 'return' ? 'Return' : 'Replace'}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-600">Reason</p>
                  <p className="font-medium">{returnItem.reason}</p>
                </div>
                <div>
                  <p className="text-gray-600">Requested On</p>
                  <p className="font-medium">
                    {new Date(returnItem.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Last Updated</p>
                  <p className="font-medium">
                    {new Date(returnItem.updated_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
