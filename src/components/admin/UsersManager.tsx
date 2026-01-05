import { useState } from 'react';
import { UserCog, Shield, Activity, Plus, CreditCard as Edit, Trash2 } from 'lucide-react';

export function UsersManager() {
  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'logs'>('users');

  const users = [
    {
      id: 1,
      name: 'Admin User',
      email: 'admin@shophub.com',
      role: 'Super Admin',
      status: 'Active',
      lastLogin: '2024-01-15 10:30 AM',
      permissions: ['All']
    },
    {
      id: 2,
      name: 'Store Manager',
      email: 'manager@shophub.com',
      role: 'Manager',
      status: 'Active',
      lastLogin: '2024-01-15 09:15 AM',
      permissions: ['Products', 'Orders', 'Customers']
    },
    {
      id: 3,
      name: 'Support Staff',
      email: 'support@shophub.com',
      role: 'Support',
      status: 'Active',
      lastLogin: '2024-01-14 04:45 PM',
      permissions: ['Orders', 'Customers', 'Support']
    },
  ];

  const roles = [
    {
      id: 1,
      name: 'Super Admin',
      description: 'Full access to all features and settings',
      permissions: ['Dashboard', 'Products', 'Orders', 'Customers', 'Settings', 'Users'],
      userCount: 1
    },
    {
      id: 2,
      name: 'Manager',
      description: 'Manage products, orders, and customers',
      permissions: ['Dashboard', 'Products', 'Orders', 'Customers', 'Reports'],
      userCount: 1
    },
    {
      id: 3,
      name: 'Support',
      description: 'Handle customer support and orders',
      permissions: ['Orders', 'Customers', 'Support'],
      userCount: 1
    },
  ];

  const activityLogs = [
    {
      id: 1,
      user: 'Admin User',
      action: 'Created new product',
      details: 'Wireless Headphones',
      timestamp: '2024-01-15 10:30 AM',
      ip: '192.168.1.100'
    },
    {
      id: 2,
      user: 'Store Manager',
      action: 'Updated order status',
      details: 'Order #12345 marked as shipped',
      timestamp: '2024-01-15 09:15 AM',
      ip: '192.168.1.101'
    },
    {
      id: 3,
      user: 'Support Staff',
      action: 'Responded to customer query',
      details: 'Ticket #789',
      timestamp: '2024-01-14 04:45 PM',
      ip: '192.168.1.102'
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Users & Roles</h1>
        <p className="text-gray-600">Manage user accounts, roles, and permissions</p>
      </div>

      {/* User Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{users.length}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <UserCog className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {users.filter(u => u.status === 'Active').length}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <Shield className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Roles</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">{roles.length}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <Shield className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Activity Logs</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">{activityLogs.length}</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <Activity className="text-orange-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="border-b">
          <div className="flex">
            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'users'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <UserCog size={20} />
              <span>Users</span>
            </button>
            <button
              onClick={() => setActiveTab('roles')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'roles'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Shield size={20} />
              <span>Roles & Permissions</span>
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'logs'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Activity size={20} />
              <span>Activity Logs</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">User Management</h3>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center space-x-2">
                  <Plus size={16} />
                  <span>Add User</span>
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">User</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Role</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Last Login</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Permissions</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium text-gray-900">{user.name}</p>
                            <p className="text-sm text-gray-500">{user.email}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-900">{user.role}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            {user.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-600 text-sm">{user.lastLogin}</td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1">
                            {user.permissions.slice(0, 3).map((permission, index) => (
                              <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                {permission}
                              </span>
                            ))}
                            {user.permissions.length > 3 && (
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                                +{user.permissions.length - 3}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex justify-end space-x-2">
                            <button className="p-2 text-blue-600 hover:bg-blue-50 rounded transition">
                              <Edit size={16} />
                            </button>
                            <button className="p-2 text-red-600 hover:bg-red-50 rounded transition">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'roles' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Roles & Permissions</h3>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center space-x-2">
                  <Plus size={16} />
                  <span>Create Role</span>
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {roles.map((role) => (
                  <div key={role.id} className="border rounded-lg p-6 hover:shadow-md transition">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold text-gray-900">{role.name}</h4>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        {role.userCount} users
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mb-4">{role.description}</p>
                    <div className="space-y-2 mb-4">
                      <p className="text-sm font-medium text-gray-700">Permissions:</p>
                      <div className="flex flex-wrap gap-1">
                        {role.permissions.map((permission, index) => (
                          <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {permission}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button className="flex-1 text-blue-600 hover:text-blue-700 text-sm font-medium">
                        Edit
                      </button>
                      <button className="flex-1 text-red-600 hover:text-red-700 text-sm font-medium">
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Activity Logs</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">User</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Action</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Details</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Timestamp</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">IP Address</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activityLogs.map((log) => (
                      <tr key={log.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium text-gray-900">{log.user}</td>
                        <td className="py-3 px-4 text-gray-900">{log.action}</td>
                        <td className="py-3 px-4 text-gray-600">{log.details}</td>
                        <td className="py-3 px-4 text-gray-600 text-sm">{log.timestamp}</td>
                        <td className="py-3 px-4 text-gray-600 font-mono text-sm">{log.ip}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}