import { useState, useEffect } from 'react';
import { CreditCard, Plus, Trash2, Check } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export function Payments() {
  const { user } = useAuth();
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadPaymentMethods();
    }
  }, [user]);

  const loadPaymentMethods = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('saved_payment_methods')
      .select('*')
      .eq('user_id', user!.id)
      .order('is_default', { ascending: false });

    setPaymentMethods(data || []);
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this payment method?')) return;

    await supabase.from('saved_payment_methods').delete().eq('id', id);
    loadPaymentMethods();
  };

  const handleSetDefault = async (id: string) => {
    await supabase
      .from('saved_payment_methods')
      .update({ is_default: false })
      .eq('user_id', user!.id);

    await supabase
      .from('saved_payment_methods')
      .update({ is_default: true })
      .eq('id', id);

    loadPaymentMethods();
  };

  const getCardIcon = (type: string) => {
    return <CreditCard className="text-blue-600" size={24} />;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading payment methods...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <CreditCard className="text-blue-600" size={32} />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Payment Methods</h2>
              <p className="text-gray-600">Manage your saved payment methods</p>
            </div>
          </div>
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
            <Plus size={20} />
            <span>Add Payment Method</span>
          </button>
        </div>

        {paymentMethods.length === 0 ? (
          <div className="text-center py-12">
            <CreditCard className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600">No payment methods saved</p>
            <p className="text-sm text-gray-500 mt-2">Add a payment method for faster checkout</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {paymentMethods.map((method) => (
              <div
                key={method.id}
                className={`p-6 border-2 rounded-lg ${method.is_default ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
              >
                {method.is_default && (
                  <div className="flex items-center space-x-2 text-blue-600 mb-3">
                    <Check size={16} />
                    <span className="text-sm font-medium">Default Payment Method</span>
                  </div>
                )}

                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    {getCardIcon(method.type)}
                    <div>
                      <p className="font-bold text-gray-900">
                        {method.type.toUpperCase()} •••• {method.last_four}
                      </p>
                      <p className="text-sm text-gray-600">{method.provider}</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  {!method.is_default && (
                    <button
                      onClick={() => handleSetDefault(method.id)}
                      className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
                    >
                      Set Default
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(method.id)}
                    className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="font-semibold text-gray-900 mb-2">Secure Payments</h3>
        <p className="text-sm text-gray-700">
          Your payment information is encrypted and stored securely. We never store your full card details.
        </p>
      </div>
    </div>
  );
}
