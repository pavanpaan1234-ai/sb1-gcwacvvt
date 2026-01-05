import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { MessageSquare, Plus, Edit, CheckCircle, XCircle, Info, Save, X } from 'lucide-react';

interface WhatsAppProvider {
  id: string;
  name: string;
  provider_type: string;
  description: string | null;
  api_endpoint: string;
  api_version: string;
  is_platform_managed: boolean;
  is_active: boolean;
  requires_business_account: boolean;
  supports_templates: boolean;
  supports_media: boolean;
  supports_interactive: boolean;
  rate_limit_per_second: number;
  pricing_model: string | null;
  documentation_url: string | null;
  created_at: string;
}

export function WhatsAppProvidersManager() {
  const [providers, setProviders] = useState<WhatsAppProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProvider, setEditingProvider] = useState<WhatsAppProvider | null>(null);

  useEffect(() => {
    loadProviders();
  }, []);

  const loadProviders = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('whatsapp_providers')
        .select('*')
        .order('is_platform_managed', { ascending: false });

      if (error) throw error;
      setProviders(data || []);
    } catch (error) {
      console.error('Error loading providers:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleProviderStatus = async (providerId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('whatsapp_providers')
        .update({ is_active: !currentStatus })
        .eq('id', providerId);

      if (error) throw error;
      await loadProviders();
    } catch (error: any) {
      alert('Error updating provider: ' + error.message);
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
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start space-x-3">
        <Info className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
        <div>
          <h3 className="font-semibold text-blue-900 mb-1">WhatsApp API Providers</h3>
          <p className="text-sm text-blue-800">
            Manage WhatsApp API providers available to agencies. Configure platform-managed API, official WhatsApp Business API,
            or custom API integrations. Agencies can choose to use platform API (your credentials) or their own API keys.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <MessageSquare className="text-blue-600" size={32} />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">WhatsApp Providers</h2>
            <p className="text-gray-600">{providers.length} providers configured</p>
          </div>
        </div>
        <button
          onClick={() => {
            setEditingProvider(null);
            setShowModal(true);
          }}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          <span>Add Provider</span>
        </button>
      </div>

      <div className="grid gap-6">
        {providers.map((provider) => (
          <div
            key={provider.id}
            className={`bg-white rounded-xl shadow-sm border-2 p-6 ${
              provider.is_active ? 'border-green-200' : 'border-gray-200'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-xl font-bold text-gray-900">{provider.name}</h3>
                  {provider.is_platform_managed && (
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                      Platform Managed
                    </span>
                  )}
                  {provider.is_active ? (
                    <span className="flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                      <CheckCircle size={14} />
                      <span>Active</span>
                    </span>
                  ) : (
                    <span className="flex items-center space-x-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-semibold">
                      <XCircle size={14} />
                      <span>Inactive</span>
                    </span>
                  )}
                </div>
                {provider.description && (
                  <p className="text-sm text-gray-600 mb-3">{provider.description}</p>
                )}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Type</p>
                    <p className="font-medium text-gray-900 capitalize">{provider.provider_type}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">API Version</p>
                    <p className="font-medium text-gray-900">{provider.api_version}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Rate Limit</p>
                    <p className="font-medium text-gray-900">{provider.rate_limit_per_second}/sec</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Endpoint</p>
                    <p className="font-medium text-gray-900 text-xs truncate">{provider.api_endpoint || 'Custom'}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => toggleProviderStatus(provider.id, provider.is_active)}
                  className={`px-3 py-2 rounded-lg transition text-sm ${
                    provider.is_active
                      ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {provider.is_active ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  onClick={() => {
                    setEditingProvider(provider);
                    setShowModal(true);
                  }}
                  className="flex items-center space-x-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                >
                  <Edit size={16} />
                  <span>Edit</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 pt-4 border-t">
              <FeatureBadge label="Templates" enabled={provider.supports_templates} />
              <FeatureBadge label="Media" enabled={provider.supports_media} />
              <FeatureBadge label="Interactive" enabled={provider.supports_interactive} />
              <FeatureBadge label="Business Account" enabled={provider.requires_business_account} />
            </div>

            {provider.documentation_url && (
              <div className="mt-4">
                <a
                  href={provider.documentation_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline"
                >
                  View Documentation
                </a>
              </div>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <ProviderModal
          provider={editingProvider}
          onClose={() => {
            setShowModal(false);
            setEditingProvider(null);
          }}
          onSave={loadProviders}
        />
      )}
    </div>
  );
}

function FeatureBadge({ label, enabled }: { label: string; enabled: boolean }) {
  return (
    <div
      className={`px-3 py-2 rounded text-sm font-medium ${
        enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
      }`}
    >
      {label}
    </div>
  );
}

function ProviderModal({
  provider,
  onClose,
  onSave,
}: {
  provider: WhatsAppProvider | null;
  onClose: () => void;
  onSave: () => void;
}) {
  const [formData, setFormData] = useState({
    name: provider?.name || '',
    provider_type: provider?.provider_type || 'custom',
    description: provider?.description || '',
    api_endpoint: provider?.api_endpoint || '',
    api_version: provider?.api_version || 'v17.0',
    is_platform_managed: provider?.is_platform_managed || false,
    requires_business_account: provider?.requires_business_account ?? true,
    supports_templates: provider?.supports_templates ?? true,
    supports_media: provider?.supports_media ?? true,
    supports_interactive: provider?.supports_interactive ?? true,
    rate_limit_per_second: provider?.rate_limit_per_second || 80,
    pricing_model: provider?.pricing_model || '',
    documentation_url: provider?.documentation_url || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!formData.name || !formData.api_endpoint) {
      alert('Name and API endpoint are required');
      return;
    }

    setSaving(true);
    try {
      const providerData = {
        ...formData,
        updated_at: new Date().toISOString(),
      };

      if (provider) {
        const { error } = await supabase
          .from('whatsapp_providers')
          .update(providerData)
          .eq('id', provider.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('whatsapp_providers')
          .insert([{ ...providerData, is_active: true, created_at: new Date().toISOString() }]);

        if (error) throw error;
      }

      alert('Provider saved successfully!');
      onSave();
      onClose();
    } catch (error: any) {
      alert('Error saving provider: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={onClose} />
      <div className="fixed inset-4 bg-white rounded-xl shadow-2xl z-50 flex flex-col max-w-4xl mx-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-2xl font-bold text-gray-900">
            {provider ? 'Edit Provider' : 'Add New Provider'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Provider Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="WhatsApp Business API"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Provider Type</label>
              <select
                value={formData.provider_type}
                onChange={(e) => setFormData({ ...formData, provider_type: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="platform">Platform Managed</option>
                <option value="official">Official WhatsApp</option>
                <option value="custom">Custom API</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">API Version</label>
              <input
                type="text"
                value={formData.api_version}
                onChange={(e) => setFormData({ ...formData, api_version: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="v17.0"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows={2}
                placeholder="Brief description of this provider"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                API Endpoint <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.api_endpoint}
                onChange={(e) => setFormData({ ...formData, api_endpoint: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="https://graph.facebook.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rate Limit (per second)</label>
              <input
                type="number"
                value={formData.rate_limit_per_second}
                onChange={(e) => setFormData({ ...formData, rate_limit_per_second: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Documentation URL</label>
              <input
                type="url"
                value={formData.documentation_url}
                onChange={(e) => setFormData({ ...formData, documentation_url: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="border-t pt-6">
            <h4 className="font-semibold text-gray-900 mb-4">Features</h4>
            <div className="grid grid-cols-2 gap-4">
              {[
                { key: 'is_platform_managed', label: 'Platform Managed' },
                { key: 'requires_business_account', label: 'Requires Business Account' },
                { key: 'supports_templates', label: 'Supports Templates' },
                { key: 'supports_media', label: 'Supports Media' },
                { key: 'supports_interactive', label: 'Supports Interactive Messages' },
              ].map((feature) => (
                <label key={feature.key} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={formData[feature.key as keyof typeof formData] as boolean}
                    onChange={(e) => setFormData({ ...formData, [feature.key]: e.target.checked })}
                    className="w-5 h-5 text-blue-600 rounded"
                  />
                  <span className="text-sm font-medium text-gray-700">{feature.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 border-t flex items-center justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-semibold disabled:bg-blue-400"
          >
            <Save size={20} />
            <span>{saving ? 'Saving...' : 'Save Provider'}</span>
          </button>
        </div>
      </div>
    </>
  );
}
