import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Palette, Save, Info, Upload, Eye } from 'lucide-react';

interface BrandingConfig {
  id: string;
  logo_light_url: string | null;
  logo_dark_url: string | null;
  favicon_url: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  platform_name: string;
  support_email: string;
  support_phone: string | null;
  footer_text: string | null;
  copyright_text: string | null;
  meta_description: string | null;
  meta_keywords: string[] | null;
  custom_css: string | null;
}

export function BrandingManager() {
  const { profile } = useAuth();
  const [config, setConfig] = useState<BrandingConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    logo_light_url: '',
    logo_dark_url: '',
    favicon_url: '',
    primary_color: '#2563eb',
    secondary_color: '#64748b',
    accent_color: '#f59e0b',
    platform_name: '',
    support_email: '',
    support_phone: '',
    footer_text: '',
    copyright_text: '',
    meta_description: '',
    custom_css: '',
  });

  useEffect(() => {
    loadConfig();
  }, [profile?.tenant_id]);

  const loadConfig = async () => {
    if (!profile?.tenant_id) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('branding_config')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setConfig(data);
        setFormData({
          logo_light_url: data.logo_light_url || '',
          logo_dark_url: data.logo_dark_url || '',
          favicon_url: data.favicon_url || '',
          primary_color: data.primary_color,
          secondary_color: data.secondary_color,
          accent_color: data.accent_color,
          platform_name: data.platform_name,
          support_email: data.support_email,
          support_phone: data.support_phone || '',
          footer_text: data.footer_text || '',
          copyright_text: data.copyright_text || '',
          meta_description: data.meta_description || '',
          custom_css: data.custom_css || '',
        });
      }
    } catch (error) {
      console.error('Error loading branding config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.tenant_id) return;

    setSaving(true);
    try {
      const brandingData = {
        tenant_id: profile.tenant_id,
        logo_light_url: formData.logo_light_url || null,
        logo_dark_url: formData.logo_dark_url || null,
        favicon_url: formData.favicon_url || null,
        primary_color: formData.primary_color,
        secondary_color: formData.secondary_color,
        accent_color: formData.accent_color,
        platform_name: formData.platform_name,
        support_email: formData.support_email,
        support_phone: formData.support_phone || null,
        footer_text: formData.footer_text || null,
        copyright_text: formData.copyright_text || null,
        meta_description: formData.meta_description || null,
        custom_css: formData.custom_css || null,
        updated_at: new Date().toISOString(),
      };

      if (config) {
        const { error } = await supabase
          .from('branding_config')
          .update(brandingData)
          .eq('id', config.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('branding_config')
          .insert([{ ...brandingData, created_at: new Date().toISOString() }]);

        if (error) throw error;
      }

      alert('Branding configuration saved successfully!');
      await loadConfig();
    } catch (error: any) {
      alert('Error saving branding: ' + error.message);
    } finally {
      setSaving(false);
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
          <h3 className="font-semibold text-blue-900 mb-1">Branding Configuration</h3>
          <p className="text-sm text-blue-800">
            Customize your platform's appearance with your agency's branding. Upload logos, set brand colors, and configure
            platform information. These settings will be applied across the admin panel, client stores, emails, and all customer-facing pages.
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <Palette className="text-blue-600" size={32} />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Branding & Identity</h2>
          <p className="text-gray-600">Customize your platform's look and feel</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Platform Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Platform Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.platform_name}
                onChange={(e) => setFormData({ ...formData, platform_name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Your Agency E-Commerce"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Displayed in header, emails, and page titles</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Support Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={formData.support_email}
                onChange={(e) => setFormData({ ...formData, support_email: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="support@youragency.com"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Main contact email for support</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Support Phone</label>
              <input
                type="tel"
                value={formData.support_phone}
                onChange={(e) => setFormData({ ...formData, support_phone: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="+1 (555) 123-4567"
              />
              <p className="text-xs text-gray-500 mt-1">Optional support phone number</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Meta Description</label>
              <input
                type="text"
                value={formData.meta_description}
                onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Your e-commerce platform description"
              />
              <p className="text-xs text-gray-500 mt-1">For SEO and social media previews</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Visual Assets</h3>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Upload className="inline mr-2" size={16} />
                Logo (Light Mode)
              </label>
              <input
                type="url"
                value={formData.logo_light_url}
                onChange={(e) => setFormData({ ...formData, logo_light_url: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="https://example.com/logo-light.png"
              />
              <p className="text-xs text-gray-500 mt-1">Logo displayed on light backgrounds (recommended: PNG with transparency, 200x50px)</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Upload className="inline mr-2" size={16} />
                Logo (Dark Mode)
              </label>
              <input
                type="url"
                value={formData.logo_dark_url}
                onChange={(e) => setFormData({ ...formData, logo_dark_url: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="https://example.com/logo-dark.png"
              />
              <p className="text-xs text-gray-500 mt-1">Logo displayed on dark backgrounds (optional)</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Upload className="inline mr-2" size={16} />
                Favicon
              </label>
              <input
                type="url"
                value={formData.favicon_url}
                onChange={(e) => setFormData({ ...formData, favicon_url: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="https://example.com/favicon.ico"
              />
              <p className="text-xs text-gray-500 mt-1">Browser tab icon (recommended: ICO or PNG, 32x32px)</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Brand Colors</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Primary Color</label>
              <div className="flex items-center space-x-3">
                <input
                  type="color"
                  value={formData.primary_color}
                  onChange={(e) => setFormData({ ...formData, primary_color: e.target.value })}
                  className="w-20 h-12 rounded-lg border border-gray-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={formData.primary_color}
                  onChange={(e) => setFormData({ ...formData, primary_color: e.target.value })}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Main brand color (buttons, links)</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Secondary Color</label>
              <div className="flex items-center space-x-3">
                <input
                  type="color"
                  value={formData.secondary_color}
                  onChange={(e) => setFormData({ ...formData, secondary_color: e.target.value })}
                  className="w-20 h-12 rounded-lg border border-gray-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={formData.secondary_color}
                  onChange={(e) => setFormData({ ...formData, secondary_color: e.target.value })}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Secondary elements and text</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Accent Color</label>
              <div className="flex items-center space-x-3">
                <input
                  type="color"
                  value={formData.accent_color}
                  onChange={(e) => setFormData({ ...formData, accent_color: e.target.value })}
                  className="w-20 h-12 rounded-lg border border-gray-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={formData.accent_color}
                  onChange={(e) => setFormData({ ...formData, accent_color: e.target.value })}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Highlights and special elements</p>
            </div>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold text-gray-900 mb-3">Color Preview</h4>
            <div className="flex items-center space-x-4">
              <button
                type="button"
                style={{ backgroundColor: formData.primary_color }}
                className="px-6 py-3 rounded-lg text-white font-semibold"
              >
                Primary Button
              </button>
              <button
                type="button"
                style={{ backgroundColor: formData.secondary_color }}
                className="px-6 py-3 rounded-lg text-white font-semibold"
              >
                Secondary Button
              </button>
              <button
                type="button"
                style={{ backgroundColor: formData.accent_color }}
                className="px-6 py-3 rounded-lg text-white font-semibold"
              >
                Accent Button
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Footer & Legal</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Footer Text</label>
              <textarea
                value={formData.footer_text}
                onChange={(e) => setFormData({ ...formData, footer_text: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="About your company, tagline, or additional footer information"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Copyright Text</label>
              <input
                type="text"
                value={formData.copyright_text}
                onChange={(e) => setFormData({ ...formData, copyright_text: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="© 2024 Your Agency. All rights reserved."
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Advanced Customization</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Custom CSS</label>
            <textarea
              value={formData.custom_css}
              onChange={(e) => setFormData({ ...formData, custom_css: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              rows={8}
              placeholder="/* Add custom CSS here */&#10;.custom-class {&#10;  /* Your styles */&#10;}"
            />
            <p className="text-xs text-gray-500 mt-1">Advanced users: Add custom CSS to further customize the appearance</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center space-x-2 bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition font-semibold disabled:bg-blue-400 text-lg"
          >
            <Save size={24} />
            <span>{saving ? 'Saving...' : 'Save Branding Configuration'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
