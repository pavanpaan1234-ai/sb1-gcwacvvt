import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Edit, Trash2, Tag, Zap, Image } from 'lucide-react';

interface MarketingProps {
  activeTab: string;
}

export function Marketing({ activeTab }: MarketingProps) {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [flashSales, setFlashSales] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    if (activeTab === 'coupons' || activeTab === 'marketing') {
      const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
      if (data) setCoupons(data);
    } else if (activeTab === 'flash-sales') {
      const { data } = await supabase.from('flash_sales').select('*').order('created_at', { ascending: false });
      if (data) setFlashSales(data);
    } else if (activeTab === 'banners') {
      const { data } = await supabase.from('banners').select('*').order('position');
      if (data) setBanners(data);
    }
    setLoading(false);
  };

  const deleteCoupon = async (id: string) => {
    if (confirm('Delete this coupon?')) {
      await supabase.from('coupons').delete().eq('id', id);
      loadData();
    }
  };

  const deleteFlashSale = async (id: string) => {
    if (confirm('Delete this flash sale?')) {
      await supabase.from('flash_sales').delete().eq('id', id);
      loadData();
    }
  };

  const deleteBanner = async (id: string) => {
    if (confirm('Delete this banner?')) {
      await supabase.from('banners').delete().eq('id', id);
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

  const renderCoupons = () => (
    <div className="space-y-4">
      <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
        <Plus size={20} />
        <span>Add Coupon</span>
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((coupon) => (
          <div key={coupon.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Tag className="text-blue-600" size={24} />
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">{coupon.code}</h3>
                  <span className={`inline-block px-2 py-1 text-xs rounded-full mt-1 ${
                    coupon.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {coupon.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Type:</span>
                <span className="font-medium text-gray-900 capitalize">{coupon.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Value:</span>
                <span className="font-medium text-gray-900">
                  {coupon.type === 'percentage' ? `${coupon.value}%` : `$${coupon.value}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Used:</span>
                <span className="font-medium text-gray-900">
                  {coupon.used_count}/{coupon.usage_limit || '∞'}
                </span>
              </div>
              {coupon.valid_until && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Expires:</span>
                  <span className="font-medium text-gray-900">
                    {new Date(coupon.valid_until).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>

            <div className="flex space-x-2 pt-4 border-t">
              <button
                onClick={() => toggleActive('coupons', coupon.id, coupon.is_active)}
                className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition"
              >
                {coupon.is_active ? 'Deactivate' : 'Activate'}
              </button>
              <button
                onClick={() => deleteCoupon(coupon.id)}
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

  const renderFlashSales = () => (
    <div className="space-y-4">
      <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
        <Plus size={20} />
        <span>Add Flash Sale</span>
      </button>

      <div className="space-y-4">
        {flashSales.map((sale) => (
          <div key={sale.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Zap className="text-orange-500" size={24} />
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">{sale.name}</h3>
                  <p className="text-sm text-gray-600">
                    {sale.discount_percentage}% off | {new Date(sale.start_date).toLocaleDateString()} - {new Date(sale.end_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  sale.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {sale.is_active ? 'Active' : 'Inactive'}
                </span>
                <button
                  onClick={() => toggleActive('flash_sales', sale.id, sale.is_active)}
                  className="px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition"
                >
                  Toggle
                </button>
                <button
                  onClick={() => deleteFlashSale(sale.id)}
                  className="px-3 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderBanners = () => (
    <div className="space-y-4">
      <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
        <Plus size={20} />
        <span>Add Banner</span>
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.map((banner) => (
          <div key={banner.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <img
              src={banner.image_url}
              alt={banner.title}
              className="w-full h-48 object-cover rounded-lg mb-4"
            />
            <h3 className="font-bold text-gray-900 text-lg mb-2">{banner.title}</h3>
            <p className="text-sm text-gray-600 mb-4">Position: {banner.position}</p>
            <div className="flex space-x-2">
              <button className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition">
                Edit
              </button>
              <button
                onClick={() => deleteBanner(banner.id)}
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

  return (
    <div className="p-6">
      {(activeTab === 'coupons' || activeTab === 'marketing') && renderCoupons()}
      {activeTab === 'flash-sales' && renderFlashSales()}
      {activeTab === 'banners' && renderBanners()}
    </div>
  );
}
