import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { sendWhatsAppMessage } from '../../lib/whatsapp';
import {
  Users,
  Plus,
  Upload,
  Download,
  Search,
  Send,
  Edit,
  Trash2,
  Save,
  X,
  CheckCircle,
  Tag,
  MessageSquare,
  Filter
} from 'lucide-react';

interface Contact {
  id: string;
  phone_number: string;
  name: string | null;
  email: string | null;
  tags: string[] | null;
  opt_in_status: string;
  is_blocked: boolean;
  total_messages_sent: number;
  total_messages_received: number;
  last_message_at: string | null;
  created_at: string;
}

export function WhatsAppContacts() {
  const { profile } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [importData, setImportData] = useState('');

  useEffect(() => {
    loadContacts();
  }, [profile?.tenant_id]);

  useEffect(() => {
    filterContacts();
  }, [contacts, searchTerm, filterStatus]);

  const loadContacts = async () => {
    if (!profile?.tenant_id) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('whatsapp_contacts')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .order('last_message_at', { ascending: false, nullsFirst: false });

      if (error) throw error;
      setContacts(data || []);
    } catch (error) {
      console.error('Error loading contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterContacts = () => {
    let filtered = contacts;

    if (searchTerm) {
      filtered = filtered.filter(
        (c) =>
          c.phone_number.includes(searchTerm) ||
          c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'all') {
      if (filterStatus === 'opted_in') {
        filtered = filtered.filter((c) => c.opt_in_status === 'opted_in');
      } else if (filterStatus === 'blocked') {
        filtered = filtered.filter((c) => c.is_blocked);
      }
    }

    setFilteredContacts(filtered);
  };

  const deleteContact = async (contactId: string) => {
    if (!confirm('Are you sure you want to delete this contact?')) return;

    try {
      const { error } = await supabase
        .from('whatsapp_contacts')
        .delete()
        .eq('id', contactId);

      if (error) throw error;
      alert('Contact deleted successfully');
      await loadContacts();
    } catch (error: any) {
      alert('Error deleting contact: ' + error.message);
    }
  };

  const exportContacts = () => {
    const csv = [
      ['Phone Number', 'Name', 'Email', 'Tags', 'Status', 'Messages Sent', 'Messages Received', 'Last Message'],
      ...contacts.map((c) => [
        c.phone_number,
        c.name || '',
        c.email || '',
        c.tags?.join(';') || '',
        c.opt_in_status,
        c.total_messages_sent,
        c.total_messages_received,
        c.last_message_at ? new Date(c.last_message_at).toLocaleString() : '',
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whatsapp-contacts-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = async () => {
    if (!importData.trim() || !profile?.tenant_id) return;

    try {
      const lines = importData.trim().split('\n');
      const contacts = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const values = line.split(',').map((v) => v.replace(/^"|"$/g, '').trim());
        const [phoneNumber, name, email, tags] = values;

        if (phoneNumber) {
          contacts.push({
            tenant_id: profile.tenant_id,
            phone_number: phoneNumber,
            name: name || null,
            email: email || null,
            tags: tags ? tags.split(';').filter(Boolean) : null,
            opt_in_status: 'opted_in',
            is_blocked: false,
          });
        }
      }

      const { error } = await supabase
        .from('whatsapp_contacts')
        .upsert(contacts, {
          onConflict: 'tenant_id,phone_number',
          ignoreDuplicates: false,
        });

      if (error) throw error;

      alert(`Successfully imported ${contacts.length} contacts!`);
      setShowImportModal(false);
      setImportData('');
      await loadContacts();
    } catch (error: any) {
      alert('Error importing contacts: ' + error.message);
    }
  };

  const handleQuickMessage = async (contact: Contact) => {
    const message = prompt(`Send message to ${contact.name || contact.phone_number}:`);
    if (!message) return;

    try {
      const result = await sendWhatsAppMessage({
        to: contact.phone_number,
        type: 'text',
        text: message,
      });

      if (result.success) {
        alert('Message sent successfully!');
      } else {
        alert('Failed to send message: ' + (result.error || 'Unknown error'));
      }
    } catch (error: any) {
      alert('Error sending message: ' + error.message);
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
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Users className="text-blue-600" size={32} />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">WhatsApp Contacts</h2>
            <p className="text-gray-600">{contacts.length} total contacts</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={exportContacts}
            className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition"
          >
            <Download size={20} />
            <span>Export</span>
          </button>
          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
          >
            <Upload size={20} />
            <span>Import</span>
          </button>
          <button
            onClick={() => {
              setEditingContact(null);
              setShowModal(true);
            }}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            <Plus size={20} />
            <span>Add Contact</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by phone, name, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter size={20} className="text-gray-600" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Contacts</option>
              <option value="opted_in">Opted In</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tags</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Messages</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Message</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredContacts.map((contact) => (
              <tr key={contact.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4">
                  <div>
                    <p className="font-medium text-gray-900">{contact.name || 'Unknown'}</p>
                    {contact.email && <p className="text-sm text-gray-500">{contact.email}</p>}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{contact.phone_number}</td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-1">
                    {contact.tags?.map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      contact.opt_in_status === 'opted_in'
                        ? 'bg-green-100 text-green-700'
                        : contact.is_blocked
                        ? 'bg-red-100 text-red-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {contact.is_blocked ? 'Blocked' : contact.opt_in_status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  ↑ {contact.total_messages_sent} / ↓ {contact.total_messages_received}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {contact.last_message_at
                    ? new Date(contact.last_message_at).toLocaleDateString()
                    : 'Never'}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end space-x-2">
                    <button
                      onClick={() => handleQuickMessage(contact)}
                      className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                      title="Send Message"
                    >
                      <Send size={16} />
                    </button>
                    <button
                      onClick={() => {
                        setEditingContact(contact);
                        setShowModal(true);
                      }}
                      className="p-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                      title="Edit"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => deleteContact(contact.id)}
                      className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredContacts.length === 0 && (
          <div className="text-center py-12">
            <Users className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600">No contacts found</p>
          </div>
        )}
      </div>

      {showModal && (
        <ContactModal
          contact={editingContact}
          tenantId={profile?.tenant_id || ''}
          onClose={() => {
            setShowModal(false);
            setEditingContact(null);
          }}
          onSave={loadContacts}
        />
      )}

      {showImportModal && (
        <ImportModal
          importData={importData}
          setImportData={setImportData}
          onClose={() => {
            setShowImportModal(false);
            setImportData('');
          }}
          onImport={handleImport}
        />
      )}
    </div>
  );
}

function ContactModal({
  contact,
  tenantId,
  onClose,
  onSave,
}: {
  contact: Contact | null;
  tenantId: string;
  onClose: () => void;
  onSave: () => void;
}) {
  const [formData, setFormData] = useState({
    phone_number: contact?.phone_number || '',
    name: contact?.name || '',
    email: contact?.email || '',
    tags: contact?.tags?.join(', ') || '',
    opt_in_status: contact?.opt_in_status || 'opted_in',
    is_blocked: contact?.is_blocked || false,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!formData.phone_number) {
      alert('Phone number is required');
      return;
    }

    setSaving(true);
    try {
      const contactData = {
        tenant_id: tenantId,
        phone_number: formData.phone_number,
        name: formData.name || null,
        email: formData.email || null,
        tags: formData.tags ? formData.tags.split(',').map((t) => t.trim()).filter(Boolean) : null,
        opt_in_status: formData.opt_in_status,
        is_blocked: formData.is_blocked,
      };

      if (contact) {
        const { error } = await supabase
          .from('whatsapp_contacts')
          .update(contactData)
          .eq('id', contact.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('whatsapp_contacts')
          .insert([contactData]);

        if (error) throw error;
      }

      alert('Contact saved successfully!');
      onSave();
      onClose();
    } catch (error: any) {
      alert('Error saving contact: ' + error.message);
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
            {contact ? 'Edit Contact' : 'Add New Contact'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={formData.phone_number}
              onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="+1234567890"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="customer, vip, newsletter"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Opt-in Status</label>
            <select
              value={formData.opt_in_status}
              onChange={(e) => setFormData({ ...formData, opt_in_status: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="opted_in">Opted In</option>
              <option value="opted_out">Opted Out</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="is_blocked"
              checked={formData.is_blocked}
              onChange={(e) => setFormData({ ...formData, is_blocked: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <label htmlFor="is_blocked" className="text-sm font-medium text-gray-700">
              Block this contact
            </label>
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
            <span>{saving ? 'Saving...' : 'Save Contact'}</span>
          </button>
        </div>
      </div>
    </>
  );
}

function ImportModal({
  importData,
  setImportData,
  onClose,
  onImport,
}: {
  importData: string;
  setImportData: (data: string) => void;
  onClose: () => void;
  onImport: () => void;
}) {
  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={onClose} />
      <div className="fixed inset-4 bg-white rounded-xl shadow-2xl z-50 flex flex-col max-w-3xl mx-auto my-auto max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-2xl font-bold text-gray-900">Import Contacts</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">CSV Format</h4>
            <p className="text-sm text-blue-800 mb-2">
              Paste your CSV data below. First line should be headers:
            </p>
            <code className="block bg-white p-2 rounded text-xs">
              Phone Number,Name,Email,Tags
              <br />
              +1234567890,John Doe,john@example.com,customer;vip
            </code>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              CSV Data <span className="text-red-500">*</span>
            </label>
            <textarea
              value={importData}
              onChange={(e) => setImportData(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              rows={12}
              placeholder="Phone Number,Name,Email,Tags&#10;+1234567890,John Doe,john@example.com,customer;vip"
            />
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
            onClick={onImport}
            className="flex items-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-semibold"
          >
            <Upload size={20} />
            <span>Import Contacts</span>
          </button>
        </div>
      </div>
    </>
  );
}
