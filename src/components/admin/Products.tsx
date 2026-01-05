import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Edit, Trash2, Search, Eye, EyeOff } from 'lucide-react';

interface ProductsProps {
  activeTab: string;
}

export function Products({ activeTab }: ProductsProps) {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [attributes, setAttributes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    switch (activeTab) {
      case 'all-products':
      case 'products':
        await loadProducts();
        break;
      case 'categories':
        await loadCategories();
        break;
      case 'brands':
        await loadBrands();
        break;
      case 'attributes':
        await loadAttributes();
        break;
    }
    setLoading(false);
  };

  const loadProducts = async () => {
    const { data } = await supabase
      .from('products')
      .select('*, categories(name), brands(name)')
      .order('created_at', { ascending: false });
    if (data) setProducts(data);
  };

  const loadCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('name');
    if (data) setCategories(data);
  };

  const loadBrands = async () => {
    const { data } = await supabase
      .from('brands')
      .select('*')
      .order('name');
    if (data) setBrands(data);
  };

  const loadAttributes = async () => {
    const { data } = await supabase
      .from('product_attributes')
      .select('*, attribute_values(*)')
      .order('name');
    if (data) setAttributes(data);
  };

  const toggleProductVisibility = async (productId: string, currentStatus: boolean) => {
    await supabase
      .from('products')
      .update({ is_visible: !currentStatus })
      .eq('id', productId);
    loadProducts();
  };

  const deleteProduct = async (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      await supabase.from('products').delete().eq('id', id);
      loadProducts();
    }
  };

  const deleteCategory = async (id: string) => {
    if (confirm('Are you sure? This will affect related products.')) {
      await supabase.from('categories').delete().eq('id', id);
      loadCategories();
    }
  };

  const deleteBrand = async (id: string) => {
    if (confirm('Are you sure?')) {
      await supabase.from('brands').delete().eq('id', id);
      loadBrands();
    }
  };

  const deleteAttribute = async (id: string) => {
    if (confirm('Are you sure?')) {
      await supabase.from('product_attributes').delete().eq('id', id);
      loadAttributes();
    }
  };

  const AddProductForm = () => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Add New Product</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Product Name"
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <input
          type="number"
          placeholder="Price"
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <input
          type="number"
          placeholder="Stock"
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <input
          type="text"
          placeholder="Image URL"
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <textarea
          placeholder="Description"
          rows={3}
          className="md:col-span-2 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <div className="md:col-span-2 flex space-x-3">
          <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
            Save Product
          </button>
          <button
            onClick={() => setShowAddForm(false)}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );

  const renderProductsList = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          <span>Add Product</span>
        </button>
      </div>

      {showAddForm && <AddProductForm />}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Product</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Category</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Brand</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Price</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Stock</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Visible</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products
              .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((product) => (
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
                        <p className="text-sm text-gray-500">{product.sku || 'No SKU'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-gray-700">
                    {product.categories?.name || 'Uncategorized'}
                  </td>
                  <td className="py-4 px-4 text-gray-700">
                    {product.brands?.name || 'No Brand'}
                  </td>
                  <td className="py-4 px-4 text-gray-900 font-medium">
                    ${Number(product.price).toFixed(2)}
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      product.stock === 0 ? 'bg-red-100 text-red-800' :
                      product.stock < 10 ? 'bg-orange-100 text-orange-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {product.stock} units
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <button
                      onClick={() => toggleProductVisibility(product.id, product.is_visible)}
                      className="p-2 hover:bg-gray-100 rounded transition"
                    >
                      {product.is_visible ? (
                        <Eye size={18} className="text-green-600" />
                      ) : (
                        <EyeOff size={18} className="text-gray-400" />
                      )}
                    </button>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex justify-end space-x-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded transition">
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => deleteProduct(product.id)}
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

  const renderCategories = () => (
    <div className="space-y-4">
      <button
        onClick={() => setShowAddForm(!showAddForm)}
        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
      >
        <Plus size={20} />
        <span>Add Category</span>
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category) => (
          <div key={category.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            {category.image_url && (
              <img
                src={category.image_url}
                alt={category.name}
                className="w-full h-32 object-cover rounded-lg mb-4"
              />
            )}
            <h3 className="text-lg font-bold text-gray-900 mb-2">{category.name}</h3>
            <p className="text-sm text-gray-600 mb-4">{category.description}</p>
            <div className="flex space-x-2">
              <button className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition">
                Edit
              </button>
              <button
                onClick={() => deleteCategory(category.id)}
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

  const renderBrands = () => (
    <div className="space-y-4">
      <button
        onClick={() => setShowAddForm(!showAddForm)}
        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
      >
        <Plus size={20} />
        <span>Add Brand</span>
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {brands.map((brand) => (
          <div key={brand.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            {brand.logo_url && (
              <img
                src={brand.logo_url}
                alt={brand.name}
                className="w-full h-20 object-contain mb-4"
              />
            )}
            <h3 className="text-lg font-bold text-gray-900 mb-2">{brand.name}</h3>
            <p className="text-sm text-gray-600 mb-4">{brand.description}</p>
            <div className="flex space-x-2">
              <button className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition">
                Edit
              </button>
              <button
                onClick={() => deleteBrand(brand.id)}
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

  const renderAttributes = () => (
    <div className="space-y-4">
      <button
        onClick={() => setShowAddForm(!showAddForm)}
        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
      >
        <Plus size={20} />
        <span>Add Attribute</span>
      </button>

      <div className="space-y-4">
        {attributes.map((attr) => (
          <div key={attr.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">{attr.name}</h3>
              <div className="flex space-x-2">
                <button className="px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition">
                  Add Value
                </button>
                <button
                  onClick={() => deleteAttribute(attr.id)}
                  className="px-3 py-1 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
                >
                  Delete
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {attr.attribute_values?.map((value: any) => (
                <span
                  key={value.id}
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                >
                  {value.value}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {(activeTab === 'all-products' || activeTab === 'products') && renderProductsList()}
      {activeTab === 'add-product' && <AddProductForm />}
      {activeTab === 'categories' && renderCategories()}
      {activeTab === 'brands' && renderBrands()}
      {activeTab === 'attributes' && renderAttributes()}
    </div>
  );
}
