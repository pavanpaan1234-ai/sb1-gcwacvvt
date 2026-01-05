import { useState, useEffect } from 'react';
import { Palette, Search, Eye, Check, Settings, Download, Tag, Plus, Upload, Link as LinkIcon, Info, FileCode } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Theme {
  id: string;
  name: string;
  slug: string;
  description: string;
  thumbnail_url: string;
  tags: string[];
  version: string;
  is_installed: boolean;
  is_active: boolean;
  config_schema: any;
  author: string;
  created_at: string;
  updated_at: string;
}

export function ThemesManager() {
  const { profile } = useAuth();
  const [themes, setThemes] = useState<Theme[]>([]);
  const [filteredThemes, setFilteredThemes] = useState<Theme[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [previewTheme, setPreviewTheme] = useState<Theme | null>(null);
  const [customizeTheme, setCustomizeTheme] = useState<Theme | null>(null);
  const [applying, setApplying] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  useEffect(() => {
    loadThemes();
  }, []);

  useEffect(() => {
    filterAndSortThemes();
  }, [themes, searchQuery, filterStatus, sortBy]);

  const loadThemes = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('themes')
      .select('*')
      .order('created_at', { ascending: false });

    setThemes(data || []);
    setLoading(false);
  };

  const filterAndSortThemes = () => {
    let filtered = [...themes];

    if (searchQuery) {
      filtered = filtered.filter(
        (theme) =>
          theme.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          theme.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          theme.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    if (filterStatus !== 'all') {
      if (filterStatus === 'active') {
        filtered = filtered.filter((theme) => theme.is_active);
      } else if (filterStatus === 'installed') {
        filtered = filtered.filter((theme) => theme.is_installed);
      }
    }

    if (sortBy === 'newest') {
      filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } else if (sortBy === 'alphabetical') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    setFilteredThemes(filtered);
  };

  const handleApplyTheme = async (theme: Theme) => {
    if (theme.is_active) return;

    const confirmed = confirm(
      `Apply "${theme.name}" theme?\n\nThis will replace the current active theme's layout and styling. Your products, orders, and customer data will remain unchanged.`
    );

    if (!confirmed) return;

    setApplying(theme.id);

    try {
      const { error } = await supabase
        .from('themes')
        .update({ is_active: true })
        .eq('id', theme.id);

      if (error) throw error;

      await supabase
        .from('store_config')
        .update({ value: { value: theme.id } })
        .eq('key', 'active_theme_id');

      await loadThemes();
      alert('Theme applied successfully!');
    } catch (error: any) {
      alert('Error applying theme: ' + error.message);
    } finally {
      setApplying(null);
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
          <h3 className="font-semibold text-blue-900 mb-1">Themes Management</h3>
          <p className="text-sm text-blue-800">
            Customize your store's appearance with themes. Themes control the visual design, layout, colors, and overall styling of your e-commerce store.
            You can preview themes before applying them, customize colors and layouts, or upload your own custom theme. Only one theme can be active at a time.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Palette className="text-blue-600" size={32} />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Themes</h2>
            <p className="text-gray-600">Manage your store's appearance</p>
          </div>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          <span>Upload Custom Theme</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search themes by name, description, or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Themes</option>
            <option value="active">Active</option>
            <option value="installed">Installed</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="newest">Newest First</option>
            <option value="alphabetical">Alphabetical</option>
          </select>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredThemes.map((theme) => (
            <div
              key={theme.id}
              className={`border-2 rounded-xl overflow-hidden transition hover:shadow-lg ${
                theme.is_active ? 'border-green-500 bg-green-50' : 'border-gray-200'
              }`}
            >
              <div className="relative">
                <img
                  src={theme.thumbnail_url}
                  alt={theme.name}
                  className="w-full h-48 object-cover"
                />
                {theme.is_active && (
                  <div className="absolute top-3 right-3 bg-green-600 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center space-x-1">
                    <Check size={16} />
                    <span>Active</span>
                  </div>
                )}
              </div>

              <div className="p-5">
                <div className="mb-3">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{theme.name}</h3>
                  <p className="text-sm text-gray-600">{theme.description}</p>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {theme.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center space-x-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
                    >
                      <Tag size={12} />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <span>v{theme.version}</span>
                  <span>By {theme.author}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setPreviewTheme(theme)}
                    className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                  >
                    <Eye size={16} />
                    <span>Preview</span>
                  </button>

                  {theme.is_active ? (
                    <button
                      disabled
                      className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg cursor-not-allowed"
                    >
                      <Check size={16} />
                      <span>Active</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleApplyTheme(theme)}
                      disabled={applying === theme.id}
                      className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:bg-blue-400"
                    >
                      {applying === theme.id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <>
                          <Download size={16} />
                          <span>Apply</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <button
                  onClick={() => setCustomizeTheme(theme)}
                  className="w-full mt-2 flex items-center justify-center space-x-2 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  <Settings size={16} />
                  <span>Customize</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredThemes.length === 0 && (
          <div className="text-center py-12">
            <Palette className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600">No themes found</p>
          </div>
        )}
      </div>

      {previewTheme && (
        <ThemePreview theme={previewTheme} onClose={() => setPreviewTheme(null)} />
      )}

      {customizeTheme && (
        <ThemeCustomizer theme={customizeTheme} onClose={() => setCustomizeTheme(null)} onSave={loadThemes} />
      )}

      {showUploadModal && (
        <UploadThemeModal onClose={() => setShowUploadModal(false)} onSave={loadThemes} userId={profile?.id || ''} />
      )}
    </div>
  );
}

function ThemePreview({ theme, onClose }: { theme: Theme; onClose: () => void }) {
  const [device, setDevice] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');

  const deviceWidths = {
    mobile: '375px',
    tablet: '768px',
    desktop: '100%',
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-75 z-50" onClick={onClose} />
      <div className="fixed inset-4 bg-white rounded-xl shadow-2xl z-50 flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{theme.name} Preview</h3>
            <p className="text-gray-600 text-sm">Preview mode - Changes are not saved</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setDevice('mobile')}
                className={`px-3 py-2 rounded ${device === 'mobile' ? 'bg-white shadow' : ''}`}
              >
                Mobile
              </button>
              <button
                onClick={() => setDevice('tablet')}
                className={`px-3 py-2 rounded ${device === 'tablet' ? 'bg-white shadow' : ''}`}
              >
                Tablet
              </button>
              <button
                onClick={() => setDevice('desktop')}
                className={`px-3 py-2 rounded ${device === 'desktop' ? 'bg-white shadow' : ''}`}
              >
                Desktop
              </button>
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold"
            >
              Close Preview
            </button>
          </div>
        </div>

        <div className="flex-1 p-6 overflow-auto bg-gray-100">
          <div
            className="mx-auto bg-white shadow-lg rounded-lg overflow-hidden transition-all duration-300"
            style={{ width: deviceWidths[device], maxWidth: '100%' }}
          >
            <div className="p-8 text-center">
              <img src={theme.thumbnail_url} alt={theme.name} className="w-full h-64 object-cover rounded-lg mb-6" />
              <h2 className="text-3xl font-bold mb-4">{theme.name}</h2>
              <p className="text-gray-600 mb-6">{theme.description}</p>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-gray-100 rounded-lg">
                  <p className="font-semibold">Primary Color</p>
                  <div
                    className="mt-2 h-12 rounded"
                    style={{ backgroundColor: theme.config_schema.colors?.primary || '#2563eb' }}
                  ></div>
                </div>
                <div className="p-4 bg-gray-100 rounded-lg">
                  <p className="font-semibold">Accent Color</p>
                  <div
                    className="mt-2 h-12 rounded"
                    style={{ backgroundColor: theme.config_schema.colors?.accent || '#f59e0b' }}
                  ></div>
                </div>
              </div>
              <p className="text-sm text-gray-500">This is a preview using the theme's default configuration</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function ThemeCustomizer({
  theme,
  onClose,
  onSave,
}: {
  theme: Theme;
  onClose: () => void;
  onSave: () => void;
}) {
  const [config, setConfig] = useState(theme.config_schema);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('themes')
        .update({ config_schema: config, updated_at: new Date().toISOString() })
        .eq('id', theme.id);

      if (error) throw error;

      alert('Theme settings saved successfully!');
      onSave();
      onClose();
    } catch (error: any) {
      alert('Error saving settings: ' + error.message);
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
            <h3 className="text-2xl font-bold text-gray-900">Customize {theme.name}</h3>
            <p className="text-gray-600 text-sm">Configure theme settings and appearance</p>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            Cancel
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Colors</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Primary Color</label>
                <input
                  type="color"
                  value={config.colors?.primary || '#2563eb'}
                  onChange={(e) =>
                    setConfig({ ...config, colors: { ...config.colors, primary: e.target.value } })
                  }
                  className="w-full h-12 rounded-lg border border-gray-300"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Secondary Color</label>
                <input
                  type="color"
                  value={config.colors?.secondary || '#64748b'}
                  onChange={(e) =>
                    setConfig({ ...config, colors: { ...config.colors, secondary: e.target.value } })
                  }
                  className="w-full h-12 rounded-lg border border-gray-300"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Accent Color</label>
                <input
                  type="color"
                  value={config.colors?.accent || '#f59e0b'}
                  onChange={(e) =>
                    setConfig({ ...config, colors: { ...config.colors, accent: e.target.value } })
                  }
                  className="w-full h-12 rounded-lg border border-gray-300"
                />
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Layout</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Max Width</label>
                <input
                  type="text"
                  value={config.layout?.maxWidth || '1280px'}
                  onChange={(e) =>
                    setConfig({ ...config, layout: { ...config.layout, maxWidth: e.target.value } })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Desktop Grid Columns</label>
                <input
                  type="number"
                  min="1"
                  max="6"
                  value={config.layout?.gridColumns?.desktop || 4}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      layout: {
                        ...config.layout,
                        gridColumns: { ...config.layout.gridColumns, desktop: parseInt(e.target.value) },
                      },
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Header</h4>
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={config.header?.sticky || false}
                onChange={(e) =>
                  setConfig({ ...config, header: { ...config.header, sticky: e.target.checked } })
                }
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Sticky Header</span>
            </label>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Product Cards</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Border Radius</label>
                <input
                  type="text"
                  value={config.productCard?.borderRadius || '8px'}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      productCard: { ...config.productCard, borderRadius: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={config.productCard?.showWishlist || false}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      productCard: { ...config.productCard, showWishlist: e.target.checked },
                    })
                  }
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Show Wishlist Button</span>
              </label>
            </div>
          </div>
        </div>

        <div className="p-6 border-t">
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold disabled:bg-blue-400"
          >
            {saving ? 'Saving...' : 'Save Theme Settings'}
          </button>
        </div>
      </div>
    </>
  );
}

function UploadThemeModal({
  onClose,
  onSave,
  userId,
}: {
  onClose: () => void;
  onSave: () => void;
  userId: string;
}) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    thumbnail_url: '',
    theme_file_url: '',
    preview_url: '',
    tags: [] as string[],
  });
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadMethod, setUploadMethod] = useState<'file' | 'url'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()],
      });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((t) => t !== tag),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { error } = await supabase.from('custom_themes').insert([
        {
          name: formData.name,
          description: formData.description,
          thumbnail_url: formData.thumbnail_url || 'https://images.pexels.com/photos/1779487/pexels-photo-1779487.jpeg?auto=compress&cs=tinysrgb&w=800',
          theme_file_url: formData.theme_file_url,
          preview_url: formData.preview_url,
          config_schema: {
            tags: formData.tags,
            uploadedAt: new Date().toISOString(),
          },
          is_active: false,
          is_public: false,
          created_by: userId,
        },
      ]);

      if (error) throw error;

      alert('Custom theme uploaded successfully!');
      onSave();
      onClose();
    } catch (error: any) {
      alert('Error uploading theme: ' + error.message);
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
            <h3 className="text-2xl font-bold text-gray-900">Upload Custom Theme</h3>
            <p className="text-gray-600 text-sm">Add your own theme design to your store</p>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-auto p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Theme Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="My Awesome Theme"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Describe your theme..."
              required
            />
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start space-x-3 mb-3">
              <FileCode className="text-amber-600 flex-shrink-0 mt-0.5" size={20} />
              <div>
                <h4 className="font-semibold text-amber-900 mb-2">Supported Theme Types & Code</h4>
                <div className="text-sm text-amber-800 space-y-2">
                  <p className="font-medium">Your theme package can include:</p>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li><strong>HTML/CSS/JavaScript:</strong> Custom layouts, components, and interactive elements</li>
                    <li><strong>React/Vue/Angular:</strong> Modern framework-based themes</li>
                    <li><strong>Tailwind CSS:</strong> Utility-first CSS styling</li>
                    <li><strong>SASS/LESS:</strong> Preprocessor stylesheets</li>
                    <li><strong>Images & Fonts:</strong> Custom assets and typography</li>
                    <li><strong>Configuration Files:</strong> JSON/YAML theme settings</li>
                  </ul>
                  <p className="font-medium mt-3">Package Format:</p>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li><strong>ZIP Archive:</strong> Compressed folder containing all theme files</li>
                    <li><strong>Must include:</strong> index.html (entry point), styles/, scripts/, assets/</li>
                    <li><strong>Optional:</strong> config.json, README.md, LICENSE</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Upload Method <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-4 mb-4">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  value="file"
                  checked={uploadMethod === 'file'}
                  onChange={(e) => setUploadMethod(e.target.value as 'file' | 'url')}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Upload File</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  value="url"
                  checked={uploadMethod === 'url'}
                  onChange={(e) => setUploadMethod(e.target.value as 'file' | 'url')}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Provide URL</span>
              </label>
            </div>

            {uploadMethod === 'file' ? (
              <div>
                <label className="block">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition cursor-pointer">
                    <Upload className="mx-auto text-gray-400 mb-2" size={32} />
                    <p className="text-sm text-gray-600 mb-1">
                      {selectedFile ? selectedFile.name : 'Click to upload or drag and drop'}
                    </p>
                    <p className="text-xs text-gray-500">ZIP, RAR, or TAR.GZ (Max 50MB)</p>
                    <input
                      type="file"
                      accept=".zip,.rar,.tar.gz"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </div>
                </label>
                {selectedFile && (
                  <p className="text-sm text-green-600 mt-2 flex items-center">
                    <Check size={16} className="mr-1" />
                    File selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
              </div>
            ) : (
              <div>
                <input
                  type="url"
                  value={formData.theme_file_url}
                  onChange={(e) => setFormData({ ...formData, theme_file_url: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="https://example.com/my-theme.zip"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Provide a direct download link to your theme package (must be publicly accessible)
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <LinkIcon className="inline mr-2" size={16} />
              Preview URL
            </label>
            <input
              type="url"
              value={formData.preview_url}
              onChange={(e) => setFormData({ ...formData, preview_url: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="https://demo.example.com/my-theme"
            />
            <p className="text-xs text-gray-500 mt-1">Link to a live preview or demo of your theme</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Thumbnail URL</label>
            <input
              type="url"
              value={formData.thumbnail_url}
              onChange={(e) => setFormData({ ...formData, thumbnail_url: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="https://example.com/thumbnail.jpg"
            />
            <p className="text-xs text-gray-500 mt-1">Optional: Add a thumbnail image URL (defaults to placeholder)</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Add tags (e.g., Modern, Minimal)"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center space-x-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-blue-900"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">Tips for Custom Themes</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Upload your theme package to a reliable file hosting service</li>
              <li>• Include all necessary files (HTML, CSS, JS, images)</li>
              <li>• Provide a live preview URL so tenants can see the theme in action</li>
              <li>• Use descriptive names and tags to help tenants find your theme</li>
            </ul>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold disabled:bg-blue-400"
            >
              {saving ? 'Uploading...' : 'Upload Theme'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
