import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { AlertTriangle, Package } from 'lucide-react';

interface InventoryProps {
  activeTab: string;
}

export function Inventory({ activeTab }: InventoryProps) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadInventory();
  }, [activeTab]);

  const loadInventory = async () => {
    setLoading(true);
    let query = supabase.from('products').select('*');

    if (activeTab === 'low-stock') {
      query = query.lt('stock', 10).gt('stock', 0);
    } else if (activeTab === 'out-of-stock') {
      query = query.eq('stock', 0);
    }

    const { data } = await query.order('stock', { ascending: true });
    if (data) setProducts(data);
    setLoading(false);
  };

  const updateStock = async (productId: string, newStock: number) => {
    await supabase
      .from('products')
      .update({ stock: newStock })
      .eq('id', productId);
    loadInventory();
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
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Product</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Current Stock</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Update Stock</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-t hover:bg-gray-50">
                <td className="py-4 px-4">
                  <div className="flex items-center space-x-3">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div>
                      <p className="font-medium text-gray-900">{product.name}</p>
                      <p className="text-sm text-gray-500">${Number(product.price).toFixed(2)}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <span className={`text-lg font-bold ${
                    product.stock === 0 ? 'text-red-600' :
                    product.stock < 10 ? 'text-orange-600' :
                    'text-gray-900'
                  }`}>
                    {product.stock}
                  </span>
                </td>
                <td className="py-4 px-4">
                  {product.stock === 0 ? (
                    <span className="flex items-center space-x-1 text-red-600">
                      <AlertTriangle size={16} />
                      <span>Out of Stock</span>
                    </span>
                  ) : product.stock < 10 ? (
                    <span className="flex items-center space-x-1 text-orange-600">
                      <AlertTriangle size={16} />
                      <span>Low Stock</span>
                    </span>
                  ) : (
                    <span className="flex items-center space-x-1 text-green-600">
                      <Package size={16} />
                      <span>In Stock</span>
                    </span>
                  )}
                </td>
                <td className="py-4 px-4">
                  <input
                    type="number"
                    defaultValue={product.stock}
                    onBlur={(e) => updateStock(product.id, parseInt(e.target.value) || 0)}
                    className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
