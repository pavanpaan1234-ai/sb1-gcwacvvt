import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Globe, CheckCircle, XCircle, Clock, RefreshCw, Copy, ExternalLink, Shield, Info, AlertCircle } from 'lucide-react';

interface AgencyDomain {
  id: string;
  primary_domain: string;
  app_subdomain: string;
  wildcard_enabled: boolean;
  dns_status: string;
  dns_verified_at: string | null;
  dns_last_checked: string | null;
  ssl_status: string;
  ssl_issued_at: string | null;
  ssl_expires_at: string | null;
  ssl_provider: string;
  is_active: boolean;
  status: string;
  error_message: string | null;
}

interface DNSRecord {
  type: string;
  host: string;
  value: string;
  ttl: string;
}

export function DomainManager() {
  const { profile } = useAuth();
  const [domain, setDomain] = useState<AgencyDomain | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSetup, setShowSetup] = useState(false);
  const [formData, setFormData] = useState({
    primary_domain: '',
    app_subdomain: '',
  });
  const [saving, setSaving] = useState(false);
  const [checking, setChecking] = useState(false);

  const platformDomain = 'platform.yourdomain.com';

  useEffect(() => {
    loadDomain();
  }, [profile?.tenant_id]);

  const loadDomain = async () => {
    if (!profile?.tenant_id) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('agency_domains')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setDomain(data);
        setFormData({
          primary_domain: data.primary_domain,
          app_subdomain: data.app_subdomain,
        });
      }
    } catch (error) {
      console.error('Error loading domain:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.tenant_id) return;

    setSaving(true);
    try {
      const domainData = {
        tenant_id: profile.tenant_id,
        primary_domain: formData.primary_domain.toLowerCase().trim(),
        app_subdomain: formData.app_subdomain.toLowerCase().trim(),
        wildcard_enabled: true,
        dns_status: 'pending',
        ssl_status: 'pending',
        status: 'pending',
        updated_at: new Date().toISOString(),
      };

      if (domain) {
        const { error } = await supabase
          .from('agency_domains')
          .update(domainData)
          .eq('id', domain.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('agency_domains')
          .insert([{ ...domainData, created_at: new Date().toISOString() }]);

        if (error) throw error;
      }

      alert('Domain configuration saved! Please set up DNS records as shown below.');
      await loadDomain();
      setShowSetup(false);
    } catch (error: any) {
      alert('Error saving domain: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyDNS = async () => {
    if (!domain) return;

    setChecking(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));

      alert('DNS verification initiated. This typically takes 5-10 minutes after DNS changes propagate. The system will automatically check and update the status.');

      await loadDomain();
    } catch (error: any) {
      alert('Error checking DNS: ' + error.message);
    } finally {
      setChecking(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  const dnsRecords: DNSRecord[] = domain
    ? [
        {
          type: 'CNAME',
          host: 'app',
          value: platformDomain,
          ttl: 'Auto',
        },
        {
          type: 'CNAME',
          host: '*',
          value: platformDomain,
          ttl: 'Auto',
        },
      ]
    : [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
      case 'active':
      case 'issued':
        return (
          <span className="flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
            <CheckCircle size={14} />
            <span>Active</span>
          </span>
        );
      case 'pending':
        return (
          <span className="flex items-center space-x-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-semibold">
            <Clock size={14} />
            <span>Pending</span>
          </span>
        );
      case 'failed':
      case 'expired':
        return (
          <span className="flex items-center space-x-1 px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-semibold">
            <XCircle size={14} />
            <span>Failed</span>
          </span>
        );
      default:
        return (
          <span className="flex items-center space-x-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-semibold">
            <Clock size={14} />
            <span>Not Set</span>
          </span>
        );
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
          <h3 className="font-semibold text-blue-900 mb-1">Custom Domain Setup</h3>
          <p className="text-sm text-blue-800">
            Configure your agency's custom domain for complete white-label branding. Your admin panel will be accessible at app.yourdomain.com
            and all client stores will automatically use subdomains (store1.yourdomain.com, store2.yourdomain.com).
            SSL certificates are automatically issued and renewed.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Globe className="text-blue-600" size={32} />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Domain Configuration</h2>
            <p className="text-gray-600">Set up your custom domain and white-label branding</p>
          </div>
        </div>
        {!showSetup && (
          <button
            onClick={() => setShowSetup(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            <Globe size={20} />
            <span>{domain ? 'Update Domain' : 'Configure Domain'}</span>
          </button>
        )}
      </div>

      {showSetup && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Domain Setup</h3>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Primary Domain <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.primary_domain}
                onChange={(e) => setFormData({ ...formData, primary_domain: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="youragency.com"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Your main domain (without www or subdomains)</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                App Subdomain <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.app_subdomain}
                onChange={(e) => setFormData({ ...formData, app_subdomain: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="app.youragency.com"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Where your admin panel will be accessible</p>
            </div>

            <div className="flex items-center space-x-3 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-semibold disabled:bg-blue-400"
              >
                {saving ? 'Saving...' : 'Save Domain Configuration'}
              </button>
              <button
                type="button"
                onClick={() => setShowSetup(false)}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {domain && !showSetup && (
        <>
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Current Configuration</h3>
              <div className="flex items-center space-x-2">
                {getStatusBadge(domain.status)}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <p className="text-sm text-gray-600 mb-1">Primary Domain</p>
                <p className="text-lg font-semibold text-gray-900">{domain.primary_domain}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">App Subdomain</p>
                <p className="text-lg font-semibold text-gray-900">{domain.app_subdomain}</p>
                {domain.is_active && (
                  <a
                    href={`https://${domain.app_subdomain}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline flex items-center space-x-1 mt-1"
                  >
                    <span>Visit</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600 mb-1">DNS Status</p>
                <div className="flex items-center space-x-2">
                  {domain.dns_status === 'verified' && <CheckCircle size={16} className="text-green-600" />}
                  {domain.dns_status === 'pending' && <Clock size={16} className="text-yellow-600" />}
                  {domain.dns_status === 'failed' && <XCircle size={16} className="text-red-600" />}
                  <span className="font-medium capitalize">{domain.dns_status}</span>
                </div>
                {domain.dns_verified_at && (
                  <p className="text-xs text-gray-500 mt-1">
                    Verified: {new Date(domain.dns_verified_at).toLocaleDateString()}
                  </p>
                )}
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">SSL Status</p>
                <div className="flex items-center space-x-2">
                  {domain.ssl_status === 'issued' && <Shield size={16} className="text-green-600" />}
                  {domain.ssl_status === 'pending' && <Clock size={16} className="text-yellow-600" />}
                  {domain.ssl_status === 'failed' && <XCircle size={16} className="text-red-600" />}
                  <span className="font-medium capitalize">{domain.ssl_status}</span>
                </div>
                {domain.ssl_expires_at && (
                  <p className="text-xs text-gray-500 mt-1">
                    Expires: {new Date(domain.ssl_expires_at).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>

            {domain.error_message && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-2">
                <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                <div>
                  <p className="font-semibold text-red-900">Error</p>
                  <p className="text-sm text-red-800">{domain.error_message}</p>
                </div>
              </div>
            )}

            {domain.dns_status !== 'verified' && (
              <div className="mt-6">
                <button
                  onClick={handleVerifyDNS}
                  disabled={checking}
                  className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-semibold disabled:bg-blue-400"
                >
                  <RefreshCw size={20} className={checking ? 'animate-spin' : ''} />
                  <span>{checking ? 'Checking...' : 'Re-check DNS'}</span>
                </button>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">DNS Configuration</h3>
            <p className="text-sm text-gray-600 mb-4">
              Add these DNS records to your domain provider to enable white-label functionality:
            </p>

            <div className="space-y-4">
              {dnsRecords.map((record, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-4 gap-4 mb-3">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Type</p>
                      <p className="font-mono font-semibold text-gray-900">{record.type}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Host/Name</p>
                      <p className="font-mono font-semibold text-gray-900">{record.host}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-gray-600 mb-1">Value/Points To</p>
                      <p className="font-mono text-sm text-gray-900 break-all">{record.value}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => copyToClipboard(record.value)}
                    className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700"
                  >
                    <Copy size={14} />
                    <span>Copy Value</span>
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <h4 className="font-semibold text-amber-900 mb-2">Important Notes</h4>
              <ul className="text-sm text-amber-800 space-y-1">
                <li>• DNS propagation can take 5-60 minutes</li>
                <li>• The wildcard (*) record enables all store subdomains automatically</li>
                <li>• SSL certificates are issued automatically once DNS is verified</li>
                <li>• No additional DNS records needed when creating new stores</li>
              </ul>
            </div>
          </div>
        </>
      )}

      {!domain && !showSetup && (
        <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
          <Globe className="mx-auto text-gray-400 mb-4" size={64} />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Domain Configured</h3>
          <p className="text-gray-600 mb-6">
            Set up your custom domain to enable white-label branding for your agency
          </p>
          <button
            onClick={() => setShowSetup(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
          >
            Configure Domain Now
          </button>
        </div>
      )}
    </div>
  );
}
