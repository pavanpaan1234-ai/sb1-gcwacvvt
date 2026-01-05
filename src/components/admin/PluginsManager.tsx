import { useState, useEffect } from 'react';
import { Plug, Search, Power, PowerOff, Settings, Tag } from 'lucide-react';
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
}

export function PluginsManager() {
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [filteredPlugins, setFilteredPlugins] = useState<Plugin[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [configuring, setConfiguring] = useState<Plugin | null>(null);
  const [activating, setActivating] = useState<string | null>(null);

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
      .eq('is_installed', true)
      .order('category', { ascending: true });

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

  const handleTogglePlugin = async (plugin: Plugin) => {
    setActivating(plugin.id);

    const action = plugin.is_active ? 'deactivate' : 'activate';
    const confirmed = confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} "${plugin.name}"?`);

    if (!confirmed) {
      setActivating(null);
      return;
    }

    try {
      const { error } = await supabase
        .from('plugins')
        .update({ is_active: !plugin.is_active })
        .eq('id', plugin.id);

      if (error) throw error;

      await loadPlugins();
      alert(`Plugin ${action}d successfully!`);
    } catch (error: any) {
      alert('Error: ' + error.message);
    } finally {
      setActivating(null);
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
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Plug className="text-blue-600" size={32} />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Plugins</h2>
            <p className="text-gray-600">Extend your store with powerful features</p>
          </div>
        </div>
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
                {cat.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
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
                  onClick={() => handleTogglePlugin(plugin)}
                  disabled={activating === plugin.id}
                  className={`p-2 rounded-lg transition ${
                    plugin.is_active
                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  } disabled:opacity-50`}
                  title={plugin.is_active ? 'Deactivate' : 'Activate'}
                >
                  {activating === plugin.id ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
                  ) : plugin.is_active ? (
                    <Power size={18} />
                  ) : (
                    <PowerOff size={18} />
                  )}
                </button>
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-2">{plugin.name}</h3>
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{plugin.description}</p>

              <div className="flex items-center space-x-2 mb-4">
                <span className="inline-flex items-center space-x-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                  <Tag size={12} />
                  <span>{plugin.category.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</span>
                </span>
                <span className="text-xs text-gray-500">v{plugin.version}</span>
              </div>

              <p className="text-xs text-gray-500 mb-3">By {plugin.author}</p>

              {plugin.is_active && (
                <button
                  onClick={() => setConfiguring(plugin)}
                  className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  <Settings size={16} />
                  <span>Configure</span>
                </button>
              )}

              {!plugin.is_active && (
                <button
                  onClick={() => handleTogglePlugin(plugin)}
                  disabled={activating === plugin.id}
                  className="w-full flex items-center justify-center space-x-2 px-3 py-2 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition disabled:opacity-50"
                >
                  <Power size={16} />
                  <span>Activate</span>
                </button>
              )}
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

      {configuring && <PluginConfigModal plugin={configuring} onClose={() => setConfiguring(null)} />}
    </div>
  );
}

function PluginConfigModal({ plugin, onClose }: { plugin: Plugin; onClose: () => void }) {
  const [settings, setSettings] = useState(plugin.settings || {});
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('plugins')
        .update({ settings, updated_at: new Date().toISOString() })
        .eq('id', plugin.id);

      if (error) throw error;

      alert('Settings saved successfully!');
      onClose();
    } catch (error: any) {
      alert('Error saving settings: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const renderConfigField = (key: string, schema: any) => {
    const value = settings[key] || schema.default || '';

    switch (schema.type) {
      case 'string':
        return (
          <input
            type="text"
            value={value}
            onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            required={schema.required}
            placeholder={schema.label}
          />
        );
      case 'number':
        return (
          <input
            type="number"
            value={value}
            onChange={(e) => setSettings({ ...settings, [key]: parseInt(e.target.value) })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            required={schema.required}
          />
        );
      case 'boolean':
        return (
          <label className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={!!value}
              onChange={(e) => setSettings({ ...settings, [key]: e.target.checked })}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Enable</span>
          </label>
        );
      case 'select':
        return (
          <select
            value={value}
            onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            required={schema.required}
          >
            <option value="">Select...</option>
            {schema.options?.map((opt: string) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        );
      case 'text':
        return (
          <textarea
            value={value}
            onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            rows={4}
            required={schema.required}
          />
        );
      case 'color':
        return (
          <input
            type="color"
            value={value}
            onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
            className="w-full h-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        );
      default:
        return (
          <input
            type="text"
            value={value}
            onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        );
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={onClose} />
      <div className="fixed inset-y-4 right-4 w-full max-w-2xl bg-white rounded-xl shadow-2xl z-50 flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Configure {plugin.name}</h3>
            <p className="text-gray-600 text-sm">Customize plugin settings for your store</p>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            Cancel
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          {Object.keys(plugin.config_schema || {}).length === 0 ? (
            <div className="text-center py-8 text-gray-500">This plugin has no configuration options.</div>
          ) : (
            Object.entries(plugin.config_schema).map(([key, schema]: [string, any]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {schema.label}
                  {schema.required && <span className="text-red-500 ml-1">*</span>}
                </label>
                {renderConfigField(key, schema)}
              </div>
            ))
          )}
        </div>

        <div className="p-6 border-t">
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold disabled:bg-blue-400"
          >
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </div>
    </>
  );
}
