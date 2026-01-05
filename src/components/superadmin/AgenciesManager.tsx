import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import {
  Building2,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Filter,
  Eye,
  Ban,
  Play,
  Trash2,
  UserPlus,
  Edit,
  FileDown,
  Info,
  AlertCircle
} from 'lucide-react';

interface Agency {
  id: string;
  tenant: {
    id: string;
    name: string;
    slug: string;
  };
  owner_name: string;
  owner_email: string;
  owner_phone: string | null;
  company_name: string | null;
  registration_status: string;
  status: string;
  is_trial: boolean;
  trial_end_date: string | null;
  created_at: string;
  subscription?: {
    plan: {
      name: string;
      slug: string;
    };
    status: string;
  };
  whitelabel?: {
    is_enabled: boolean;
  };
}

export function AgenciesManager() {
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedAgency, setSelectedAgency] = useState<Agency | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadAgencies();
  }, []);

  const loadAgencies = async () => {
    setLoading(true);
    try {
      const { data: profilesData, error: profilesError } = await supabase
        .from('agency_profiles')
        .select(`
          *,
          tenant:tenants(id, name, slug)
        `)
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      const agenciesWithDetails = await Promise.all(
        (profilesData || []).map(async (profile) => {
          const { data: subscriptionData } = await supabase
            .from('agency_subscriptions')
            .select(`
              status,
              plan:agency_plans(name, slug)
            `)
            .eq('tenant_id', profile.tenant.id)
            .maybeSingle();

          const { data: whitelabelData } = await supabase
            .from('whitelabel_config')
            .select('is_enabled')
            .eq('tenant_id', profile.tenant.id)
            .maybeSingle();

          return {
            ...profile,
            subscription: subscriptionData || undefined,
            whitelabel: whitelabelData || undefined,
          };
        })
      );

      setAgencies(agenciesWithDetails);
    } catch (error) {
      console.error('Error loading agencies:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateAgencyStatus = async (agencyId: string, tenantId: string, newStatus: string, reason?: string) => {
    try {
      const { error } = await supabase
        .from('agency_profiles')
        .update({
          status: newStatus,
          suspension_reason: reason || null,
          suspended_at: newStatus === 'suspended' ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', agencyId);

      if (error) throw error;

      await supabase.rpc('log_audit_action', {
        p_tenant_id: tenantId,
        p_action_type: 'agency_status_change',
        p_action_category: 'agency_management',
        p_description: `Agency status changed to ${newStatus}`,
        p_target_resource_type: 'agency',
        p_target_resource_id: agencyId,
        p_metadata: { new_status: newStatus, reason: reason || null }
      });

      alert(`Agency status updated to ${newStatus}`);
      await loadAgencies();
    } catch (error: any) {
      alert('Error updating status: ' + error.message);
    }
  };

  const approveAgency = async (agencyId: string, tenantId: string) => {
    try {
      const { error } = await supabase
        .from('agency_profiles')
        .update({
          registration_status: 'approved',
          status: 'active',
          approval_date: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', agencyId);

      if (error) throw error;

      await supabase.rpc('log_audit_action', {
        p_tenant_id: tenantId,
        p_action_type: 'agency_approved',
        p_action_category: 'agency_management',
        p_description: 'Agency registration approved',
        p_target_resource_type: 'agency',
        p_target_resource_id: agencyId
      });

      alert('Agency approved successfully!');
      await loadAgencies();
    } catch (error: any) {
      alert('Error approving agency: ' + error.message);
    }
  };

  const rejectAgency = async (agencyId: string, tenantId: string, reason: string) => {
    if (!reason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    try {
      const { error } = await supabase
        .from('agency_profiles')
        .update({
          registration_status: 'rejected',
          status: 'rejected',
          internal_notes: reason,
          updated_at: new Date().toISOString(),
        })
        .eq('id', agencyId);

      if (error) throw error;

      await supabase.rpc('log_audit_action', {
        p_tenant_id: tenantId,
        p_action_type: 'agency_rejected',
        p_action_category: 'agency_management',
        p_description: `Agency registration rejected: ${reason}`,
        p_target_resource_type: 'agency',
        p_target_resource_id: agencyId
      });

      alert('Agency rejected');
      await loadAgencies();
    } catch (error: any) {
      alert('Error rejecting agency: ' + error.message);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string; icon: any; label: string }> = {
      pending: { color: 'yellow', icon: Clock, label: 'Pending' },
      active: { color: 'green', icon: CheckCircle, label: 'Active' },
      trial: { color: 'blue', icon: Clock, label: 'Trial' },
      suspended: { color: 'red', icon: Ban, label: 'Suspended' },
      expired: { color: 'gray', icon: XCircle, label: 'Expired' },
      rejected: { color: 'red', icon: XCircle, label: 'Rejected' },
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`flex items-center space-x-1 px-3 py-1 bg-${config.color}-100 text-${config.color}-700 rounded-full text-sm font-semibold`}>
        <Icon size={14} />
        <span>{config.label}</span>
      </span>
    );
  };

  const filteredAgencies = agencies.filter((agency) => {
    const matchesSearch =
      agency.tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agency.owner_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agency.tenant.slug.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || agency.status === statusFilter;

    return matchesSearch && matchesStatus;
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
          <h3 className="font-semibold text-blue-900 mb-1">Agency Management</h3>
          <p className="text-sm text-blue-800">
            Manage all agencies, approve registrations, control subscriptions, suspend accounts, and monitor activity.
            Use the status filters to find agencies that need attention.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Building2 className="text-blue-600" size={32} />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Agency Management</h2>
            <p className="text-gray-600">{filteredAgencies.length} agencies</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => alert('Export feature coming soon')}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
          >
            <FileDown size={20} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search agencies by name, email, or slug..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter size={20} className="text-gray-600" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="active">Active</option>
              <option value="trial">Trial</option>
              <option value="suspended">Suspended</option>
              <option value="expired">Expired</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredAgencies.map((agency) => (
          <div
            key={agency.id}
            className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-xl font-bold text-gray-900">{agency.tenant.name}</h3>
                  {getStatusBadge(agency.status)}
                  {agency.is_trial && (
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                      Trial
                    </span>
                  )}
                  {agency.whitelabel?.is_enabled && (
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                      White-Label
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600">Slug: {agency.tenant.slug}</p>
                <p className="text-sm text-gray-600">Owner: {agency.owner_name} ({agency.owner_email})</p>
                {agency.company_name && (
                  <p className="text-sm text-gray-600">Company: {agency.company_name}</p>
                )}
                {agency.subscription && (
                  <p className="text-sm text-gray-600">
                    Plan: {agency.subscription.plan.name} ({agency.subscription.status})
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-2">
                {agency.registration_status === 'pending' && (
                  <>
                    <button
                      onClick={() => approveAgency(agency.id, agency.tenant.id)}
                      className="flex items-center space-x-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
                    >
                      <CheckCircle size={16} />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => {
                        const reason = prompt('Enter rejection reason:');
                        if (reason) rejectAgency(agency.id, agency.tenant.id, reason);
                      }}
                      className="flex items-center space-x-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm"
                    >
                      <XCircle size={16} />
                      <span>Reject</span>
                    </button>
                  </>
                )}

                {agency.status === 'active' && (
                  <button
                    onClick={() => {
                      const reason = prompt('Enter suspension reason:');
                      if (reason) updateAgencyStatus(agency.id, agency.tenant.id, 'suspended', reason);
                    }}
                    className="flex items-center space-x-1 px-3 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition text-sm"
                  >
                    <Ban size={16} />
                    <span>Suspend</span>
                  </button>
                )}

                {agency.status === 'suspended' && (
                  <button
                    onClick={() => updateAgencyStatus(agency.id, agency.tenant.id, 'active')}
                    className="flex items-center space-x-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
                  >
                    <Play size={16} />
                    <span>Resume</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    setSelectedAgency(agency);
                    setShowModal(true);
                  }}
                  className="flex items-center space-x-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                >
                  <Eye size={16} />
                  <span>View</span>
                </button>
              </div>
            </div>

            {agency.is_trial && agency.trial_end_date && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center space-x-2">
                <Clock className="text-blue-600" size={16} />
                <span className="text-sm text-blue-800">
                  Trial ends: {new Date(agency.trial_end_date).toLocaleDateString()}
                </span>
              </div>
            )}

            {agency.status === 'suspended' && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-2">
                <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={16} />
                <div>
                  <p className="text-sm font-semibold text-red-900">Suspended</p>
                  {agency.suspension_reason && (
                    <p className="text-sm text-red-800">{agency.suspension_reason}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}

        {filteredAgencies.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <Building2 className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600">No agencies found</p>
          </div>
        )}
      </div>

      {showModal && selectedAgency && (
        <AgencyDetailsModal
          agency={selectedAgency}
          onClose={() => {
            setShowModal(false);
            setSelectedAgency(null);
          }}
          onUpdate={loadAgencies}
        />
      )}
    </div>
  );
}

function AgencyDetailsModal({
  agency,
  onClose,
  onUpdate,
}: {
  agency: Agency;
  onClose: () => void;
  onUpdate: () => void;
}) {
  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={onClose} />
      <div className="fixed inset-y-4 right-4 w-full max-w-2xl bg-white rounded-xl shadow-2xl z-50 flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{agency.tenant.name}</h3>
            <p className="text-gray-600 text-sm">{agency.owner_email}</p>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Agency Information</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className="font-medium text-gray-900 capitalize">{agency.status}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Registration</p>
                <p className="font-medium text-gray-900 capitalize">{agency.registration_status}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Owner Name</p>
                <p className="font-medium text-gray-900">{agency.owner_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Owner Email</p>
                <p className="font-medium text-gray-900">{agency.owner_email}</p>
              </div>
              {agency.owner_phone && (
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-medium text-gray-900">{agency.owner_phone}</p>
                </div>
              )}
              {agency.company_name && (
                <div>
                  <p className="text-sm text-gray-600">Company</p>
                  <p className="font-medium text-gray-900">{agency.company_name}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-gray-600">Created</p>
                <p className="font-medium text-gray-900">
                  {new Date(agency.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {agency.subscription && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Subscription</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Plan</p>
                  <p className="font-medium text-gray-900">{agency.subscription.plan.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <p className="font-medium text-gray-900 capitalize">{agency.subscription.status}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
