import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Shield, Activity, User } from 'lucide-react';

interface UserRolesProps {
  activeTab: string;
}

export function UserRoles({ activeTab }: UserRolesProps) {
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [activityLogs, setActivityLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    if (activeTab === 'admin-users' || activeTab === 'users-roles') {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'admin')
        .order('created_at', { ascending: false });
      if (data) setAdminUsers(data);
    } else if (activeTab === 'activity-logs') {
      const { data } = await supabase
        .from('activity_logs')
        .select('*, profiles(full_name, email)')
        .order('created_at', { ascending: false })
        .limit(50);
      if (data) setActivityLogs(data);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const renderAdminUsers = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {adminUsers.map((admin) => (
          <div key={admin.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-start space-x-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Shield className="text-purple-600" size={24} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900">{admin.full_name || 'No Name'}</h3>
                <p className="text-sm text-gray-600">{admin.email}</p>
                <span className="inline-block px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full mt-2">
                  Admin
                </span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t text-sm text-gray-600">
              Joined {new Date(admin.created_at).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderActivityLogs = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="text-left py-3 px-4 font-semibold text-gray-900">User</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-900">Action</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-900">Entity</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-900">Time</th>
          </tr>
        </thead>
        <tbody>
          {activityLogs.map((log) => (
            <tr key={log.id} className="border-t hover:bg-gray-50">
              <td className="py-4 px-4">
                <div className="flex items-center space-x-2">
                  <User size={16} className="text-gray-400" />
                  <span className="font-medium text-gray-900">
                    {log.profiles?.full_name || 'Unknown'}
                  </span>
                </div>
              </td>
              <td className="py-4 px-4">
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                  {log.action}
                </span>
              </td>
              <td className="py-4 px-4 text-gray-700 capitalize">{log.entity_type}</td>
              <td className="py-4 px-4 text-gray-600">
                {new Date(log.created_at).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderRolesPermissions = () => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Role Permissions</h3>
      <div className="space-y-4">
        <div className="border rounded-lg p-4">
          <h4 className="font-bold text-gray-900 mb-2">Admin</h4>
          <ul className="space-y-1 text-sm text-gray-600">
            <li>• Full access to all features</li>
            <li>• Can manage products, orders, and customers</li>
            <li>• Can manage other admins</li>
            <li>• Can view reports and analytics</li>
          </ul>
        </div>
        <div className="border rounded-lg p-4">
          <h4 className="font-bold text-gray-900 mb-2">Customer</h4>
          <ul className="space-y-1 text-sm text-gray-600">
            <li>• Can browse products</li>
            <li>• Can place orders</li>
            <li>• Can view order history</li>
            <li>• Can leave reviews</li>
          </ul>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6">
      {(activeTab === 'admin-users' || activeTab === 'users-roles') && renderAdminUsers()}
      {activeTab === 'activity-logs' && renderActivityLogs()}
      {activeTab === 'roles-permissions' && renderRolesPermissions()}
    </div>
  );
}
