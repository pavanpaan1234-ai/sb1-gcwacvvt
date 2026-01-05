import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Eye, Package, Truck, CheckCircle, XCircle } from 'lucide-react';

interface OrdersProps {
  activeTab: string;
}

export function Orders({ activeTab }: OrdersProps) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  useEffect(() => {
    loadOrders();
  }, [activeTab]);

  const loadOrders = async () => {
    setLoading(true);
    let query = supabase.from('orders').select('*, order_items(*)');

    const statusMap: any = {
      'pending': 'pending',
      'processing': 'processing',
      'shipped': 'shipped',
      'delivered': 'delivered',
      'cancelled': 'cancelled'
    };

    if (statusMap[activeTab]) {
      query = query.eq('status', statusMap[activeTab]);
    }

    const { data } = await query.order('created_at', { ascending: false });
    if (data) setOrders(data);
    setLoading(false);
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', orderId);
    loadOrders();
    if (selectedOrder?.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Package className="text-yellow-600" size={20} />;
      case 'processing': return <Package className="text-blue-600" size={20} />;
      case 'shipped': return <Truck className="text-purple-600" size={20} />;
      case 'delivered': return <CheckCircle className="text-green-600" size={20} />;
      case 'cancelled': return <XCircle className="text-red-600" size={20} />;
      default: return <Package size={20} />;
    }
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
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">{order.customer_name}</h3>
                  <p className="text-sm text-gray-600">{order.customer_email}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(order.created_at).toLocaleDateString()} at{' '}
                    {new Date(order.created_at).toLocaleTimeString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">${Number(order.total).toFixed(2)}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    {getStatusIcon(order.status)}
                    <span className="text-sm font-medium capitalize">{order.status}</span>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <span className="text-sm text-gray-600">
                      {order.order_items?.length || 0} items
                    </span>
                  </div>
                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition"
                  >
                    <Eye size={18} />
                    <span>View Details</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {selectedOrder && (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 h-fit sticky top-6">
            <h3 className="font-bold text-gray-900 text-lg mb-4">Order Details</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-gray-600">Customer</p>
                <p className="font-medium text-gray-900">{selectedOrder.customer_name}</p>
              </div>
              <div>
                <p className="text-gray-600">Email</p>
                <p className="font-medium text-gray-900">{selectedOrder.customer_email}</p>
              </div>
              <div>
                <p className="text-gray-600">Phone</p>
                <p className="font-medium text-gray-900">{selectedOrder.customer_phone || 'N/A'}</p>
              </div>
              <div>
                <p className="text-gray-600">Shipping Address</p>
                <p className="font-medium text-gray-900">{selectedOrder.shipping_address}</p>
              </div>
              <div>
                <p className="text-gray-600">Payment Method</p>
                <p className="font-medium text-gray-900">{selectedOrder.payment_method || 'COD'}</p>
              </div>
              <div className="pt-3 border-t">
                <p className="text-gray-600 mb-2">Items</p>
                {selectedOrder.order_items?.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between py-1">
                    <span className="text-gray-900">{item.product_name} x{item.quantity}</span>
                    <span className="font-medium">${Number(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>${Number(selectedOrder.total).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
