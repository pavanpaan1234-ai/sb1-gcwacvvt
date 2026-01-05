import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { FileText, Search, Filter, Download, Info, AlertCircle, Clock } from 'lucide-react';

interface AuditLog {
  id: string;
  action_type: string;
  action_category: string;
  description: string;
  performed_by_email: string | null;
  target_resource_type: string | null;
  target_resource_id: string | null;
  ip_address: string | null;
  severity: string;
  metadata: any;
  created_at: string;
  tenant?: {
    name: string;
    slug: string;
  };
}

export function AuditLogsViewer() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [page, setPage] = useState(1);
  const logsPerPage = 50;

  useEffect(() => {
    loadLogs();
  }, [page]);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .select(`
          *,
          tenant:tenants(name, slug)
        `)
        .order('created_at', { ascending: false })
        .range((page - 1) * logsPerPage, page * logsPerPage - 1);

      if (error) throw error;
      setLogs(data || []);
    } catch (error) {
      console.error('Error loading audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertCircle className="text-red-600" size={16} />;
      case 'warning':
        return <AlertCircle className="text-yellow-600" size={16} />;
      case 'info':
        return <Info className="text-blue-600" size={16} />;
      default:
        return <Info className="text-gray-600" size={16} />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    const config: Record<string, { color: string; label: string }> = {
      critical: { color: 'red', label: 'Critical' },
      warning: { color: 'yellow', label: 'Warning' },
      info: { color: 'blue', label: 'Info' },
    };

    const { color, label } = config[severity] || config.info;

    return (
      <span className={`px-2 py-1 bg-${color}-100 text-${color}-700 rounded text-xs font-semibold`}>
        {label}
      </span>
    );
  };

  const getCategoryBadge = (category: string) => {
    const colors: Record<string, string> = {
      agency_management: 'purple',
      white_label: 'indigo',
      subscription: 'green',
      security: 'red',
      settings: 'gray',
      store_management: 'blue',
    };

    const color = colors[category] || 'gray';

    return (
      <span className={`px-2 py-1 bg-${color}-100 text-${color}-700 rounded text-xs font-semibold`}>
        {category.replace(/_/g, ' ')}
      </span>
    );
  };

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.performed_by_email && log.performed_by_email.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = categoryFilter === 'all' || log.action_category === categoryFilter;
    const matchesSeverity = severityFilter === 'all' || log.severity === severityFilter;

    return matchesSearch && matchesCategory && matchesSeverity;
  });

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
          <h3 className="font-semibold text-blue-900 mb-1">Audit Logs</h3>
          <p className="text-sm text-blue-800">
            Complete audit trail of all sensitive actions performed in the system. Track agency approvals, status changes,
            white-label modifications, admin impersonation, and security events. All logs include timestamps, user information, and IP addresses.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <FileText className="text-blue-600" size={32} />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Audit Logs</h2>
            <p className="text-gray-600">{filteredLogs.length} logs found</p>
          </div>
        </div>
        <button
          onClick={() => alert('Export feature coming soon')}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
        >
          <Download size={20} />
          <span>Export</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-4">
        <div className="flex flex-col md:flex-row items-center space-y-3 md:space-y-0 md:space-x-4">
          <div className="flex-1 w-full relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search logs by action, description, or user..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter size={20} className="text-gray-600" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Categories</option>
              <option value="agency_management">Agency Management</option>
              <option value="white_label">White Label</option>
              <option value="subscription">Subscription</option>
              <option value="security">Security</option>
              <option value="settings">Settings</option>
              <option value="store_management">Store Management</option>
            </select>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Severity</option>
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Timestamp</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Category</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Action</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Description</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">User</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Clock size={14} />
                      <span>{new Date(log.created_at).toLocaleString()}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getCategoryBadge(log.action_category)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-gray-900">
                      {log.action_type.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="max-w-md">
                      <p className="text-sm text-gray-900">{log.description}</p>
                      {log.tenant && (
                        <p className="text-xs text-gray-500 mt-1">Agency: {log.tenant.name}</p>
                      )}
                      {log.ip_address && (
                        <p className="text-xs text-gray-500">IP: {log.ip_address}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">
                      {log.performed_by_email || 'System'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getSeverityIcon(log.severity)}
                      {getSeverityBadge(log.severity)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredLogs.length === 0 && (
          <div className="text-center py-12">
            <FileText className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600">No audit logs found</p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={() => setPage(Math.max(1, page - 1))}
          disabled={page === 1}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <span className="text-sm text-gray-600">Page {page}</span>
        <button
          onClick={() => setPage(page + 1)}
          disabled={logs.length < logsPerPage}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  );
}
