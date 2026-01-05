import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Zap, Plus, Edit, Trash2, Save, X, Copy, CheckCircle } from 'lucide-react';

interface QuickReply {
  id: string;
  shortcut: string;
  title: string;
  message: string;
  category: string | null;
  usage_count: number;
  created_at: string;
}

export function WhatsAppQuickReplies() {
  const { profile } = useAuth();
  const [quickReplies, setQuickReplies] = useState<QuickReply[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingReply, setEditingReply] = useState<QuickReply | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    loadQuickReplies();
  }, [profile?.tenant_id]);

  const loadQuickReplies = async () => {
    if (!profile?.tenant_id) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('whatsapp_quick_replies')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .order('usage_count', { ascending: false });

      if (error) throw error;
      setQuickReplies(data || []);
    } catch (error) {
      console.error('Error loading quick replies:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteReply = async (replyId: string) => {
    if (!confirm('Are you sure you want to delete this quick reply?')) return;

    try {
      const { error } = await supabase
        .from('whatsapp_quick_replies')
        .delete()
        .eq('id', replyId);

      if (error) throw error;
      alert('Quick reply deleted successfully');
      await loadQuickReplies();
    } catch (error: any) {
      alert('Error deleting quick reply: ' + error.message);
    }
  };

  const copyMessage = (replyId: string, message: string) => {
    navigator.clipboard.writeText(message);
    setCopiedId(replyId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const categories = ['General', 'Support', 'Sales', 'FAQ', 'Follow-up'];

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
          <Zap className="text-blue-600" size={32} />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Quick Replies</h2>
            <p className="text-gray-600">{quickReplies.length} saved replies</p>
          </div>
        </div>
        <button
          onClick={() => {
            setEditingReply(null);
            setShowModal(true);
          }}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          <span>Add Quick Reply</span>
        </button>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Zap className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <h3 className="font-semibold text-blue-900 mb-1">How to use Quick Replies</h3>
            <p className="text-sm text-blue-800">
              Type "/" followed by the shortcut in the message field to quickly insert a saved reply.
              For example, typing "/hi" could insert your welcome message.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {quickReplies.map((reply) => (
          <div key={reply.id} className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <code className="px-3 py-1 bg-gray-100 text-gray-900 rounded font-mono text-sm">
                    /{reply.shortcut}
                  </code>
                  <h3 className="text-lg font-bold text-gray-900">{reply.title}</h3>
                  {reply.category && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold">
                      {reply.category}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-2">{reply.message}</p>
                <p className="text-xs text-gray-500">Used {reply.usage_count} times</p>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => copyMessage(reply.id, reply.message)}
                  className="flex items-center space-x-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
                  title="Copy message"
                >
                  {copiedId === reply.id ? <CheckCircle size={16} /> : <Copy size={16} />}
                  <span>{copiedId === reply.id ? 'Copied!' : 'Copy'}</span>
                </button>
                <button
                  onClick={() => {
                    setEditingReply(reply);
                    setShowModal(true);
                  }}
                  className="flex items-center space-x-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                >
                  <Edit size={16} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => deleteReply(reply.id)}
                  className="flex items-center space-x-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {quickReplies.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <Zap className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600">No quick replies created yet</p>
            <p className="text-sm text-gray-500 mt-2">Create quick replies to speed up your responses</p>
          </div>
        )}
      </div>

      {showModal && (
        <QuickReplyModal
          reply={editingReply}
          tenantId={profile?.tenant_id || ''}
          categories={categories}
          onClose={() => {
            setShowModal(false);
            setEditingReply(null);
          }}
          onSave={loadQuickReplies}
        />
      )}
    </div>
  );
}

function QuickReplyModal({
  reply,
  tenantId,
  categories,
  onClose,
  onSave,
}: {
  reply: QuickReply | null;
  tenantId: string;
  categories: string[];
  onClose: () => void;
  onSave: () => void;
}) {
  const [formData, setFormData] = useState({
    shortcut: reply?.shortcut || '',
    title: reply?.title || '',
    message: reply?.message || '',
    category: reply?.category || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!formData.shortcut || !formData.title || !formData.message) {
      alert('Shortcut, title, and message are required');
      return;
    }

    setSaving(true);
    try {
      const replyData = {
        tenant_id: tenantId,
        shortcut: formData.shortcut.toLowerCase().replace(/[^a-z0-9]/g, ''),
        title: formData.title,
        message: formData.message,
        category: formData.category || null,
      };

      if (reply) {
        const { error } = await supabase
          .from('whatsapp_quick_replies')
          .update(replyData)
          .eq('id', reply.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('whatsapp_quick_replies')
          .insert([{
            ...replyData,
            usage_count: 0,
          }]);

        if (error) throw error;
      }

      alert('Quick reply saved successfully!');
      onSave();
      onClose();
    } catch (error: any) {
      alert('Error saving quick reply: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={onClose} />
      <div className="fixed inset-4 bg-white rounded-xl shadow-2xl z-50 flex flex-col max-w-2xl mx-auto my-auto max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-2xl font-bold text-gray-900">
            {reply ? 'Edit Quick Reply' : 'Add Quick Reply'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Shortcut <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center space-x-2">
              <span className="text-gray-500 font-mono">/</span>
              <input
                type="text"
                value={formData.shortcut}
                onChange={(e) => setFormData({ ...formData, shortcut: e.target.value })}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="hi"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Use lowercase letters and numbers only</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Welcome Message"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              rows={6}
              placeholder="Hi! Thanks for contacting us. How can I help you today?"
            />
            <p className="text-xs text-gray-500 mt-1">{formData.message.length} characters</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">No category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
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
            <span>{saving ? 'Saving...' : 'Save Quick Reply'}</span>
          </button>
        </div>
      </div>
    </>
  );
}
