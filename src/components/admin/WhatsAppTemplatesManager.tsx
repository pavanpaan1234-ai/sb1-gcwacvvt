import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { FileText, Plus, Edit, Trash2, Save, X, CheckCircle, Clock, XCircle, Info } from 'lucide-react';

interface MessageTemplate {
  id: string;
  name: string;
  language: string;
  category: string;
  template_id: string | null;
  status: string;
  header_type: string | null;
  header_content: string | null;
  body_content: string;
  footer_content: string | null;
  buttons: any[];
  variables: any[];
  rejection_reason: string | null;
  is_active: boolean;
  created_at: string;
}

export function WhatsAppTemplatesManager() {
  const { profile } = useAuth();
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(null);

  useEffect(() => {
    loadTemplates();
  }, [profile?.tenant_id]);

  const loadTemplates = async () => {
    if (!profile?.tenant_id) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('whatsapp_message_templates')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTemplates(data || []);
    } catch (error) {
      console.error('Error loading templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteTemplate = async (templateId: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return;

    try {
      const { error } = await supabase
        .from('whatsapp_message_templates')
        .delete()
        .eq('id', templateId);

      if (error) throw error;
      alert('Template deleted successfully');
      await loadTemplates();
    } catch (error: any) {
      alert('Error deleting template: ' + error.message);
    }
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { color: string; icon: any; label: string }> = {
      approved: { color: 'green', icon: CheckCircle, label: 'Approved' },
      pending: { color: 'yellow', icon: Clock, label: 'Pending' },
      rejected: { color: 'red', icon: XCircle, label: 'Rejected' },
    };

    const { color, icon: Icon, label } = config[status] || config.pending;

    return (
      <span className={`flex items-center space-x-1 px-3 py-1 bg-${color}-100 text-${color}-700 rounded-full text-sm font-semibold`}>
        <Icon size={14} />
        <span>{label}</span>
      </span>
    );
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
          <h3 className="font-semibold text-blue-900 mb-1">WhatsApp Message Templates</h3>
          <p className="text-sm text-blue-800">
            Create and manage message templates for your WhatsApp campaigns. Templates must be approved by WhatsApp before use.
            Use variables like {'{'}1{'}'}, {'{'}2{'}'} for dynamic content in your messages.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <FileText className="text-blue-600" size={32} />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Message Templates</h2>
            <p className="text-gray-600">{templates.length} templates</p>
          </div>
        </div>
        <button
          onClick={() => {
            setEditingTemplate(null);
            setShowModal(true);
          }}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          <span>Create Template</span>
        </button>
      </div>

      <div className="grid gap-4">
        {templates.map((template) => (
          <div key={template.id} className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-xl font-bold text-gray-900">{template.name}</h3>
                  {getStatusBadge(template.status)}
                  {!template.is_active && (
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-semibold">
                      Inactive
                    </span>
                  )}
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                  <span className="capitalize">Category: {template.category}</span>
                  <span className="uppercase">Language: {template.language}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    setEditingTemplate(template);
                    setShowModal(true);
                  }}
                  className="flex items-center space-x-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                >
                  <Edit size={16} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => deleteTemplate(template.id)}
                  className="flex items-center space-x-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              {template.header_content && (
                <div>
                  <p className="text-xs text-gray-600 mb-1 uppercase font-semibold">Header</p>
                  <p className="text-sm font-semibold text-gray-900">{template.header_content}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-gray-600 mb-1 uppercase font-semibold">Body</p>
                <p className="text-sm text-gray-900 whitespace-pre-wrap">{template.body_content}</p>
              </div>
              {template.footer_content && (
                <div>
                  <p className="text-xs text-gray-600 mb-1 uppercase font-semibold">Footer</p>
                  <p className="text-xs text-gray-600">{template.footer_content}</p>
                </div>
              )}
            </div>

            {template.status === 'rejected' && template.rejection_reason && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm font-semibold text-red-900 mb-1">Rejection Reason</p>
                <p className="text-sm text-red-800">{template.rejection_reason}</p>
              </div>
            )}
          </div>
        ))}

        {templates.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <FileText className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600">No message templates created yet</p>
            <p className="text-sm text-gray-500 mt-2">Create your first template to get started</p>
          </div>
        )}
      </div>

      {showModal && (
        <TemplateModal
          template={editingTemplate}
          tenantId={profile?.tenant_id || ''}
          onClose={() => {
            setShowModal(false);
            setEditingTemplate(null);
          }}
          onSave={loadTemplates}
        />
      )}
    </div>
  );
}

function TemplateModal({
  template,
  tenantId,
  onClose,
  onSave,
}: {
  template: MessageTemplate | null;
  tenantId: string;
  onClose: () => void;
  onSave: () => void;
}) {
  const [formData, setFormData] = useState({
    name: template?.name || '',
    language: template?.language || 'en',
    category: template?.category || 'marketing',
    header_type: template?.header_type || 'text',
    header_content: template?.header_content || '',
    body_content: template?.body_content || '',
    footer_content: template?.footer_content || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!formData.name || !formData.body_content) {
      alert('Name and body content are required');
      return;
    }

    setSaving(true);
    try {
      const templateData = {
        tenant_id: tenantId,
        ...formData,
        updated_at: new Date().toISOString(),
      };

      if (template) {
        const { error } = await supabase
          .from('whatsapp_message_templates')
          .update(templateData)
          .eq('id', template.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('whatsapp_message_templates')
          .insert([{
            ...templateData,
            status: 'pending',
            is_active: true,
            created_at: new Date().toISOString(),
          }]);

        if (error) throw error;
      }

      alert('Template saved successfully!');
      onSave();
      onClose();
    } catch (error: any) {
      alert('Error saving template: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={onClose} />
      <div className="fixed inset-4 bg-white rounded-xl shadow-2xl z-50 flex flex-col max-w-3xl mx-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-2xl font-bold text-gray-900">
            {template ? 'Edit Template' : 'Create New Template'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Template Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="welcome_message"
              />
              <p className="text-xs text-gray-500 mt-1">Use lowercase and underscores only</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
              <select
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="pt">Portuguese</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="marketing">Marketing</option>
                <option value="transactional">Transactional</option>
                <option value="authentication">Authentication</option>
              </select>
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Header (Optional)</label>
              <input
                type="text"
                value={formData.header_content}
                onChange={(e) => setFormData({ ...formData, header_content: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Welcome to our service!"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Body Content <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.body_content}
                onChange={(e) => setFormData({ ...formData, body_content: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                rows={6}
                placeholder="Hello {{1}}, thank you for contacting us. Your order {{2}} has been confirmed."
              />
              <p className="text-xs text-gray-500 mt-1">
                Use {'{'}{'{'} 1 {'}'} {'}'}, {'{'}{'{'} 2 {'}'} {'}'} for variables
              </p>
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Footer (Optional)</label>
              <input
                type="text"
                value={formData.footer_content}
                onChange={(e) => setFormData({ ...formData, footer_content: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Thank you for choosing us"
              />
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">Template Preview</h4>
            <div className="bg-white rounded-lg p-4 space-y-2">
              {formData.header_content && (
                <p className="font-semibold text-gray-900">{formData.header_content}</p>
              )}
              <p className="text-sm text-gray-900 whitespace-pre-wrap">
                {formData.body_content || 'Your message will appear here...'}
              </p>
              {formData.footer_content && (
                <p className="text-xs text-gray-600">{formData.footer_content}</p>
              )}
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
            <span>{saving ? 'Saving...' : 'Save Template'}</span>
          </button>
        </div>
      </div>
    </>
  );
}
