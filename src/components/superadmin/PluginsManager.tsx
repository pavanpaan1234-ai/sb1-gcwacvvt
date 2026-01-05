import { useState, useEffect } from 'react';
import { Plug, Search, Plus, Edit, Trash2, Power, PowerOff, Tag, Info } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Plugin {
  id: string;
  name: string;
  slug: string;
  description: string;
  version: string;
  author: string;
  icon_url: string | null;
  category: string;
  is_active: boolean;
  is_installed: boolean;
  config_schema: any;
  settings: any;
  requires: string[];
  created_at: string;
  updated_at: string;
}

export function PluginsManager() {
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [filteredPlugins, setFilteredPlugins] = useState<Plugin[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPlugin, setEditingPlugin] = useState<Plugin | null>(null);
  const [configuring, setConfiguringPlugin] = useState<Plugin | null>(null);

  useEffect(() => {
    loadPlugins();
  }, []);

  useEffect(() => {
    filterPlugins();
  }, [plugins, searchQuery, filterCategory]);

  const loadPlugins = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('plugins')
      .select('*')
      .order('created_at', { ascending: false });

    setPlugins(data || []);
    setLoading(false);
  };

  const filterPlugins = () => {
    let filtered = [...plugins];

    if (searchQuery) {
      filtered = filtered.filter(
        (plugin) =>
          plugin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          plugin.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          plugin.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterCategory !== 'all') {
      filtered = filtered.filter((plugin) => plugin.category === filterCategory);
    }

    setFilteredPlugins(filtered);
  };

  const handleDeletePlugin = async (plugin: Plugin) => {
    if (!confirm(`Delete plugin "${plugin.name}"? This will remove it from all tenants.`)) return;

    const { error } = await supabase.from('plugins').delete().eq('id', plugin.id);

    if (error) {
      alert('Error deleting plugin: ' + error.message);
    } else {
      await loadPlugins();
    }
  };

  const handleToggleActive = async (plugin: Plugin) => {
    const { error } = await supabase
      .from('plugins')
      .update({ is_active: !plugin.is_active })
      .eq('id', plugin.id);

    if (error) {
      alert('Error updating plugin: ' + error.message);
    } else {
      await loadPlugins();
    }
  };

  const categories = Array.from(new Set(plugins.map((p) => p.category)));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start space-x-3">
        <Info className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
        <div>
          <h3 className="font-semibold text-blue-900 mb-1">Plugins Management</h3>
          <p className="text-sm text-blue-800">
            Extend platform functionality with plugins and extensions. Plugins can add new features like payment gateways, shipping providers, analytics tools, and more.
            Each plugin can be enabled/disabled globally and configured with custom settings. Categories include Payment, Shipping, Analytics, Marketing, SEO, and Integration.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Plug className="text-blue-600" size={32} />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Plugins</h2>
            <p className="text-gray-600">Manage platform plugins and extensions</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          <span>Add Plugin</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search plugins..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlugins.map((plugin) => (
            <div
              key={plugin.id}
              className={`border-2 rounded-xl p-5 transition hover:shadow-lg ${
                plugin.is_active ? 'border-green-500 bg-green-50' : 'border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                {plugin.icon_url ? (
                  <img src={plugin.icon_url} alt={plugin.name} className="w-16 h-16 rounded-lg object-cover" />
                ) : (
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                    <Plug className="text-white" size={32} />
                  </div>
                )}
                <button
                  onClick={() => handleToggleActive(plugin)}
                  className={`p-2 rounded-lg transition ${
                    plugin.is_active
                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  title={plugin.is_active ? 'Deactivate' : 'Activate'}
                >
                  {plugin.is_active ? <Power size={18} /> : <PowerOff size={18} />}
                </button>
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-2">{plugin.name}</h3>
              <p className="text-sm text-gray-600 mb-3">{plugin.description}</p>

              <div className="flex items-center space-x-2 mb-4">
                <span className="inline-flex items-center space-x-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                  <Tag size={12} />
                  <span>{plugin.category}</span>
                </span>
                <span className="text-xs text-gray-500">v{plugin.version}</span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setEditingPlugin(plugin)}
                  className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                >
                  <Edit size={16} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDeletePlugin(plugin)}
                  className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition"
                >
                  <Trash2 size={16} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredPlugins.length === 0 && (
          <div className="text-center py-12">
            <Plug className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600">No plugins found</p>
          </div>
        )}
      </div>

      {showAddModal && <PluginFormModal onClose={() => setShowAddModal(false)} onSave={loadPlugins} />}
      {editingPlugin && (
        <PluginFormModal plugin={editingPlugin} onClose={() => setEditingPlugin(null)} onSave={loadPlugins} />
      )}
    </div>
  );
}

function PluginFormModal({
  plugin,
  onClose,
  onSave,
}: {
  plugin?: Plugin;
  onClose: () => void;
  onSave: () => void;
}) {
  const [formData, setFormData] = useState({
    name: plugin?.name || '',
    slug: plugin?.slug || '',
    description: plugin?.description || '',
    version: plugin?.version || '1.0.0',
    author: plugin?.author || 'ShopHub',
    icon_url: plugin?.icon_url || '',
    category: plugin?.category || 'general',
    is_active: plugin?.is_active || false,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (plugin) {
        const { error } = await supabase.from('plugins').update(formData).eq('id', plugin.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('plugins').insert([formData]);
        if (error) throw error;
      }

      onSave();
      onClose();
    } catch (error: any) {
      alert('Error saving plugin: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={onClose} />
      <div className="fixed inset-y-4 right-4 w-full max-w-2xl bg-white rounded-xl shadow-2xl z-50 flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-2xl font-bold text-gray-900">{plugin ? 'Edit' : 'Add'} Plugin</h3>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-auto p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Plugin Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Slug</label>
            <input
              type="text"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              required
              disabled={!!plugin}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              rows={3}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Version</label>
              <input
                type="text"
                value={formData.version}
                onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Author</label>
              <input
                type="text"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="payment">Payment</option>
              <option value="shipping">Shipping</option>
              <option value="marketing">Marketing</option>
              <option value="analytics">Analytics</option>
              <option value="seo">SEO</option>
              <option value="customer-engagement">Customer Engagement</option>
              <option value="inventory">Inventory</option>
              <option value="security">Security</option>
              <option value="general">General</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Icon URL</label>
            <input
              type="url"
              value={formData.icon_url}
              onChange={(e) => setFormData({ ...formData, icon_url: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="https://example.com/icon.png"
            />
          </div>

          <label className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Active by default</span>
          </label>

          <div className="pt-4">
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold disabled:bg-blue-400"
            >
              {saving ? 'Saving...' : plugin ? 'Update Plugin' : 'Create Plugin'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
