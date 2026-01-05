import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { MessageSquare, Save, Info, CheckCircle, XCircle, AlertCircle, Key, Webhook } from 'lucide-react';

interface WhatsAppConfig {
  id: string;
  provider_id: string | null;
  use_platform_api: boolean;
  is_enabled: boolean;
  phone_number_id: string | null;
  phone_number: string | null;
  business_account_id: string | null;
  api_key: string | null;
  access_token: string | null;
  webhook_verify_token: string | null;
  webhook_url: string | null;
  webhook_enabled: boolean;
  auto_reply_enabled: boolean;
  auto_reply_message: string | null;
  business_name: string | null;
  business_description: string | null;
  status: string;
  provider?: {
    name: string;
    provider_type: string;
  };
}

interface Provider {
  id: string;
  name: string;
  provider_type: string;
  is_platform_managed: boolean;
  is_active: boolean;
}

export function WhatsAppManager() {
  const { profile } = useAuth();
  const [config, setConfig] = useState<WhatsAppConfig | null>(null);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    provider_id: '',
    use_platform_api: true,
    is_enabled: false,
    phone_number_id: '',
    phone_number: '',
    business_account_id: '',
    api_key: '',
    access_token: '',
    webhook_verify_token: '',
    webhook_url: '',
    webhook_enabled: false,
    auto_reply_enabled: false,
    auto_reply_message: '',
    business_name: '',
    business_description: '',
  });

  useEffect(() => {
    loadData();
  }, [profile?.tenant_id]);

  const loadData = async () => {
    if (!profile?.tenant_id) return;

    setLoading(true);
    try {
      const [configResult, providersResult] = await Promise.all([
        supabase
          .from('whatsapp_config')
          .select(`
            *,
            provider:whatsapp_providers(name, provider_type)
          `)
          .eq('tenant_id', profile.tenant_id)
          .maybeSingle(),
        supabase
          .from('whatsapp_providers')
          .select('id, name, provider_type, is_platform_managed, is_active')
          .eq('is_active', true)
          .order('is_platform_managed', { ascending: false }),
      ]);

      if (configResult.error && configResult.error.code !== 'PGRST116') {
        throw configResult.error;
      }
      if (providersResult.error) throw providersResult.error;

      setProviders(providersResult.data || []);

      if (configResult.data) {
        setConfig(configResult.data);
        setFormData({
          provider_id: configResult.data.provider_id || '',
          use_platform_api: configResult.data.use_platform_api,
          is_enabled: configResult.data.is_enabled,
          phone_number_id: configResult.data.phone_number_id || '',
          phone_number: configResult.data.phone_number || '',
          business_account_id: configResult.data.business_account_id || '',
          api_key: configResult.data.api_key || '',
          access_token: configResult.data.access_token || '',
          webhook_verify_token: configResult.data.webhook_verify_token || '',
          webhook_url: configResult.data.webhook_url || '',
          webhook_enabled: configResult.data.webhook_enabled,
          auto_reply_enabled: configResult.data.auto_reply_enabled,
          auto_reply_message: configResult.data.auto_reply_message || '',
          business_name: configResult.data.business_name || '',
          business_description: configResult.data.business_description || '',
        });
      }
    } catch (error) {
      console.error('Error loading WhatsApp config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!profile?.tenant_id) return;

    if (!formData.provider_id) {
      alert('Please select a provider');
      return;
    }

    setSaving(true);
    try {
      const configData = {
        tenant_id: profile.tenant_id,
        ...formData,
        provider_id: formData.provider_id || null,
        updated_at: new Date().toISOString(),
      };

      if (config) {
        const { error } = await supabase
          .from('whatsapp_config')
          .update(configData)
          .eq('id', config.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('whatsapp_config')
          .insert([{ ...configData, created_at: new Date().toISOString() }]);

        if (error) throw error;
      }

      alert('WhatsApp configuration saved successfully!');
      await loadData();
    } catch (error: any) {
      alert('Error saving configuration: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const generateWebhookToken = () => {
    const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    setFormData({ ...formData, webhook_verify_token: token });
  };

  const selectedProvider = providers.find((p) => p.id === formData.provider_id);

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
          <h3 className="font-semibold text-blue-900 mb-1">WhatsApp Business API Configuration</h3>
          <p className="text-sm text-blue-800">
            Connect your WhatsApp Business account to send messages, automate responses, and manage customer conversations.
            You can use the platform's managed API or connect your own WhatsApp Business API credentials.
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <MessageSquare className="text-blue-600" size={32} />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">WhatsApp Configuration</h2>
          <p className="text-gray-600">Configure your WhatsApp Business API integration</p>
        </div>
      </div>

      {config && (
        <div className="bg-white rounded-xl shadow-sm border p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-sm font-medium text-gray-700">Status:</span>
              {config.is_enabled ? (
                <span className="flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                  <CheckCircle size={14} />
                  <span>Enabled</span>
                </span>
              ) : (
                <span className="flex items-center space-x-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-semibold">
                  <XCircle size={14} />
                  <span>Disabled</span>
                </span>
              )}
            </div>
            {config.phone_number && (
              <div className="text-sm text-gray-600">
                Phone: <span className="font-medium text-gray-900">{config.phone_number}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border p-6 space-y-6">
        <div>
          <label className="flex items-center space-x-2 mb-4">
            <input
              type="checkbox"
              checked={formData.is_enabled}
              onChange={(e) => setFormData({ ...formData, is_enabled: e.target.checked })}
              className="w-5 h-5 text-blue-600 rounded"
            />
            <span className="text-sm font-medium text-gray-900">Enable WhatsApp Integration</span>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            WhatsApp Provider <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.provider_id}
            onChange={(e) => {
              const provider = providers.find((p) => p.id === e.target.value);
              setFormData({
                ...formData,
                provider_id: e.target.value,
                use_platform_api: provider?.is_platform_managed || false,
              });
            }}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select a provider</option>
            {providers.map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.name} {provider.is_platform_managed && '(Platform Managed)'}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Choose platform-managed API for easy setup, or configure your own API credentials
          </p>
        </div>

        {selectedProvider && (
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Selected Provider</h4>
            <p className="text-sm text-gray-600 mb-2">{selectedProvider.name}</p>
            {selectedProvider.is_platform_managed ? (
              <div className="flex items-start space-x-2 text-sm text-green-800 bg-green-50 p-3 rounded">
                <CheckCircle size={16} className="flex-shrink-0 mt-0.5" />
                <p>
                  This is a platform-managed API. You don't need to provide your own credentials.
                  The platform will handle all API communication.
                </p>
              </div>
            ) : (
              <div className="flex items-start space-x-2 text-sm text-blue-800 bg-blue-50 p-3 rounded">
                <Info size={16} className="flex-shrink-0 mt-0.5" />
                <p>
                  You'll need to provide your own WhatsApp Business API credentials below.
                </p>
              </div>
            )}
          </div>
        )}

        {!selectedProvider?.is_platform_managed && formData.provider_id && (
          <div className="space-y-4 border-t pt-6">
            <div className="flex items-center space-x-2 mb-4">
              <Key className="text-gray-600" size={20} />
              <h4 className="font-semibold text-gray-900">API Credentials</h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number ID</label>
                <input
                  type="text"
                  value={formData.phone_number_id}
                  onChange={(e) => setFormData({ ...formData, phone_number_id: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="123456789012345"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={formData.phone_number}
                  onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="+1234567890"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Business Account ID</label>
                <input
                  type="text"
                  value={formData.business_account_id}
                  onChange={(e) => setFormData({ ...formData, business_account_id: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="123456789012345"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">API Key</label>
                <input
                  type="password"
                  value={formData.api_key}
                  onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Your API key"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Access Token</label>
                <input
                  type="password"
                  value={formData.access_token}
                  onChange={(e) => setFormData({ ...formData, access_token: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Your permanent access token"
                />
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4 border-t pt-6">
          <div className="flex items-center space-x-2 mb-4">
            <Webhook className="text-gray-600" size={20} />
            <h4 className="font-semibold text-gray-900">Webhook Configuration</h4>
          </div>

          <div>
            <label className="flex items-center space-x-2 mb-4">
              <input
                type="checkbox"
                checked={formData.webhook_enabled}
                onChange={(e) => setFormData({ ...formData, webhook_enabled: e.target.checked })}
                className="w-5 h-5 text-blue-600 rounded"
              />
              <span className="text-sm font-medium text-gray-900">Enable Webhook</span>
            </label>
          </div>

          {formData.webhook_enabled && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Webhook URL</label>
                <input
                  type="url"
                  value={formData.webhook_url}
                  onChange={(e) => setFormData({ ...formData, webhook_url: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="https://your-domain.com/webhook/whatsapp"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Verify Token</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={formData.webhook_verify_token}
                    onChange={(e) => setFormData({ ...formData, webhook_verify_token: e.target.value })}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                    placeholder="verification_token"
                  />
                  <button
                    onClick={generateWebhookToken}
                    className="px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  >
                    Generate
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4 border-t pt-6">
          <h4 className="font-semibold text-gray-900 mb-4">Auto-Reply Settings</h4>

          <div>
            <label className="flex items-center space-x-2 mb-4">
              <input
                type="checkbox"
                checked={formData.auto_reply_enabled}
                onChange={(e) => setFormData({ ...formData, auto_reply_enabled: e.target.checked })}
                className="w-5 h-5 text-blue-600 rounded"
              />
              <span className="text-sm font-medium text-gray-900">Enable Auto-Reply</span>
            </label>
          </div>

          {formData.auto_reply_enabled && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Auto-Reply Message</label>
              <textarea
                value={formData.auto_reply_message}
                onChange={(e) => setFormData({ ...formData, auto_reply_message: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Thank you for contacting us! We'll get back to you soon."
              />
            </div>
          )}
        </div>

        <div className="space-y-4 border-t pt-6">
          <h4 className="font-semibold text-gray-900 mb-4">Business Profile</h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Name</label>
              <input
                type="text"
                value={formData.business_name}
                onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Your Business Name"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Description</label>
              <textarea
                value={formData.business_description}
                onChange={(e) => setFormData({ ...formData, business_description: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows={2}
                placeholder="Brief description of your business"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4 pt-6">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center space-x-2 bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition font-semibold disabled:bg-blue-400 text-lg"
          >
            <Save size={24} />
            <span>{saving ? 'Saving...' : 'Save Configuration'}</span>
          </button>
        </div>
      </div>

      {!formData.is_enabled && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start space-x-3">
          <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <h3 className="font-semibold text-yellow-900 mb-1">WhatsApp Integration Disabled</h3>
            <p className="text-sm text-yellow-800">
              Enable the integration above to start sending and receiving WhatsApp messages.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
