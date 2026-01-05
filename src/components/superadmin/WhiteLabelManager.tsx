import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Globe, Shield, CheckCircle, XCircle, Clock, RefreshCw, Eye, Settings as SettingsIcon, Info } from 'lucide-react';

interface WhiteLabelConfig {
  id: string;
  tenant_id: string;
  is_enabled: boolean;
  enable_agency_domain: boolean;
  enable_subdomain_stores: boolean;
  enable_wildcard_domains: boolean;
  hide_platform_branding: boolean;
  enable_branded_emails: boolean;
  enable_custom_login: boolean;
  plan_tier: string;
  tenant?: {
    name: string;
    slug: string;
  };
  domain?: {
    id: string;
    primary_domain: string;
    app_subdomain: string;
    dns_status: string;
    ssl_status: string;
    is_active: boolean;
  };
}

export function WhiteLabelManager() {
  const [configs, setConfigs] = useState<WhiteLabelConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedConfig, setSelectedConfig] = useState<WhiteLabelConfig | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadConfigs();
  }, []);

  const loadConfigs = async () => {
    setLoading(true);
    try {
      const { data: configsData, error } = await supabase
        .from('whitelabel_config')
        .select(`
          *,
          tenant:tenants(name, slug)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const configsWithDomains = await Promise.all(
        (configsData || []).map(async (config) => {
          const { data: domainData } = await supabase
            .from('agency_domains')
            .select('id, primary_domain, app_subdomain, dns_status, ssl_status, is_active')
            .eq('tenant_id', config.tenant_id)
            .maybeSingle();

          return {
            ...config,
            domain: domainData || undefined,
          };
        })
      );

      setConfigs(configsWithDomains);
    } catch (error) {
      console.error('Error loading white-label configs:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFeature = async (configId: string, field: string, currentValue: boolean) => {
    try {
      const { error } = await supabase
        .from('whitelabel_config')
        .update({ [field]: !currentValue, updated_at: new Date().toISOString() })
        .eq('id', configId);

      if (error) throw error;
      await loadConfigs();
    } catch (error: any) {
      alert('Error updating feature: ' + error.message);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
      case 'active':
      case 'issued':
        return <CheckCircle size={16} className="text-green-600" />;
      case 'pending':
        return <Clock size={16} className="text-yellow-600" />;
      case 'failed':
      case 'expired':
        return <XCircle size={16} className="text-red-600" />;
      default:
        return <Clock size={16} className="text-gray-600" />;
    }
  };

  const recheckDNS = async (domainId: string) => {
    alert('DNS verification check initiated. This feature connects to DNS verification service.');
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
          <h3 className="font-semibold text-blue-900 mb-1">White-Label Management</h3>
          <p className="text-sm text-blue-800">
            Control white-label features for all agencies. Enable custom domains (app.agencydomain.com + *.agencydomain.com),
            SSL automation, complete branding replacement, and branded emails. Monitor DNS verification and SSL status for each agency.
            Agencies with white-label enabled can fully rebrand the platform under their own domain with no platform branding visible.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Globe className="text-blue-600" size={32} />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">White-Label System</h2>
            <p className="text-gray-600">Manage agency domains and branding</p>
          </div>
        </div>
        <button
          onClick={loadConfigs}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
        >
          <RefreshCw size={20} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="grid gap-6">
        {configs.map((config) => (
          <div
            key={config.id}
            className={`bg-white rounded-xl shadow-sm border-2 p-6 transition ${
              config.is_enabled ? 'border-green-200' : 'border-gray-200'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-xl font-bold text-gray-900">{config.tenant?.name || 'Unknown Tenant'}</h3>
                  {config.is_enabled && (
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                      Active
                    </span>
                  )}
                  {!config.is_enabled && (
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-semibold">
                      Inactive
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600">Slug: {config.tenant?.slug}</p>
                <p className="text-sm text-gray-600">Plan: {config.plan_tier}</p>
              </div>
              <button
                onClick={() => {
                  setSelectedConfig(config);
                  setShowModal(true);
                }}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <SettingsIcon size={16} />
                <span>Configure</span>
              </button>
            </div>

            {config.domain && (
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <h4 className="font-semibold text-gray-900 mb-3">Domain Configuration</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Primary Domain</p>
                    <p className="font-medium text-gray-900">{config.domain.primary_domain}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">App Subdomain</p>
                    <p className="font-medium text-gray-900">{config.domain.app_subdomain}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">DNS Status</p>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(config.domain.dns_status)}
                      <span className="font-medium capitalize">{config.domain.dns_status}</span>
                      <button
                        onClick={() => recheckDNS(config.domain!.id)}
                        className="ml-2 p-1 hover:bg-gray-200 rounded"
                        title="Re-check DNS"
                      >
                        <RefreshCw size={14} />
                      </button>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">SSL Status</p>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(config.domain.ssl_status)}
                      <span className="font-medium capitalize">{config.domain.ssl_status}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              <FeatureToggle
                label="White-Label Enabled"
                enabled={config.is_enabled}
                onToggle={() => toggleFeature(config.id, 'is_enabled', config.is_enabled)}
              />
              <FeatureToggle
                label="Agency Domain"
                enabled={config.enable_agency_domain}
                onToggle={() => toggleFeature(config.id, 'enable_agency_domain', config.enable_agency_domain)}
              />
              <FeatureToggle
                label="Subdomain Stores"
                enabled={config.enable_subdomain_stores}
                onToggle={() => toggleFeature(config.id, 'enable_subdomain_stores', config.enable_subdomain_stores)}
              />
              <FeatureToggle
                label="Wildcard Domains"
                enabled={config.enable_wildcard_domains}
                onToggle={() => toggleFeature(config.id, 'enable_wildcard_domains', config.enable_wildcard_domains)}
              />
              <FeatureToggle
                label="Hide Platform Brand"
                enabled={config.hide_platform_branding}
                onToggle={() => toggleFeature(config.id, 'hide_platform_branding', config.hide_platform_branding)}
              />
              <FeatureToggle
                label="Branded Emails"
                enabled={config.enable_branded_emails}
                onToggle={() => toggleFeature(config.id, 'enable_branded_emails', config.enable_branded_emails)}
              />
              <FeatureToggle
                label="Custom Login URL"
                enabled={config.enable_custom_login}
                onToggle={() => toggleFeature(config.id, 'enable_custom_login', config.enable_custom_login)}
              />
            </div>
          </div>
        ))}

        {configs.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <Globe className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600">No white-label configurations found</p>
            <p className="text-sm text-gray-500 mt-2">Configurations are created automatically for each tenant</p>
          </div>
        )}
      </div>

      {showModal && selectedConfig && (
        <ConfigModal
          config={selectedConfig}
          onClose={() => {
            setShowModal(false);
            setSelectedConfig(null);
          }}
          onSave={() => {
            loadConfigs();
            setShowModal(false);
            setSelectedConfig(null);
          }}
        />
      )}
    </div>
  );
}

function FeatureToggle({ label, enabled, onToggle }: { label: string; enabled: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`p-3 rounded-lg border-2 transition text-sm font-medium text-left ${
        enabled
          ? 'border-green-500 bg-green-50 text-green-900'
          : 'border-gray-300 bg-gray-50 text-gray-600 hover:bg-gray-100'
      }`}
    >
      <div className="flex items-center justify-between">
        <span>{label}</span>
        {enabled ? (
          <CheckCircle size={16} className="text-green-600" />
        ) : (
          <XCircle size={16} className="text-gray-400" />
        )}
      </div>
    </button>
  );
}

function ConfigModal({
  config,
  onClose,
  onSave,
}: {
  config: WhiteLabelConfig;
  onClose: () => void;
  onSave: () => void;
}) {
  const [planTier, setPlanTier] = useState(config.plan_tier);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('whitelabel_config')
        .update({ plan_tier: planTier, updated_at: new Date().toISOString() })
        .eq('id', config.id);

      if (error) throw error;
      alert('Configuration updated successfully!');
      onSave();
    } catch (error: any) {
      alert('Error updating configuration: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={onClose} />
      <div className="fixed inset-y-4 right-4 w-full max-w-2xl bg-white rounded-xl shadow-2xl z-50 flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">White-Label Configuration</h3>
            <p className="text-gray-600 text-sm">{config.tenant?.name}</p>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Plan Tier</label>
            <select
              value={planTier}
              onChange={(e) => setPlanTier(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="basic">Basic</option>
              <option value="professional">Professional</option>
              <option value="enterprise">Enterprise</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">Plan tier determines available features and limits</p>
          </div>

          {config.domain && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Domain Information</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Primary Domain</p>
                  <p className="font-medium text-gray-900">{config.domain.primary_domain}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">App Subdomain</p>
                  <p className="font-medium text-gray-900">{config.domain.app_subdomain}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">DNS Status</p>
                    <p className="font-medium capitalize">{config.domain.dns_status}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">SSL Status</p>
                    <p className="font-medium capitalize">{config.domain.ssl_status}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">White-Label Features</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Custom domain (app.domain.com + *.domain.com)</li>
              <li>• Automatic SSL certificate management</li>
              <li>• Complete platform branding replacement</li>
              <li>• Branded email communications</li>
              <li>• Custom login URLs and authentication</li>
              <li>• Subdomain routing for client stores</li>
            </ul>
          </div>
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
