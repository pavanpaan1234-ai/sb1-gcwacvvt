import { useState } from 'react';
import { HelpCircle, MessageSquare, Mail, Phone, Clock, CheckCircle } from 'lucide-react';

export function SupportManager() {
  const [filter, setFilter] = useState<'all' | 'open' | 'pending' | 'resolved'>('all');

  const tickets = [
    {
      id: 'TKT-001',
      customer: 'John Doe',
      email: 'john@example.com',
      subject: 'Order not received',
      message: 'I placed an order 5 days ago but haven\'t received it yet. Can you help?',
      status: 'open',
      priority: 'high',
      created: '2024-01-15 10:30 AM',
      lastReply: '2024-01-15 02:15 PM'
    },
    {
      id: 'TKT-002',
      customer: 'Jane Smith',
      email: 'jane@example.com',
      subject: 'Product return request',
      message: 'I would like to return a product that doesn\'t fit properly.',
      status: 'pending',
      priority: 'medium',
      created: '2024-01-14 03:45 PM',
      lastReply: '2024-01-14 04:20 PM'
    },
    {
      id: 'TKT-003',
      customer: 'Mike Johnson',
      email: 'mike@example.com',
      subject: 'Payment issue',
      message: 'My payment was charged but the order shows as failed.',
      status: 'resolved',
      priority: 'high',
      created: '2024-01-13 11:20 AM',
      lastReply: '2024-01-13 05:30 PM'
    },
  ];

  const filteredTickets = tickets.filter(ticket => 
    filter === 'all' || ticket.status === filter
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Customer Support</h1>
        <p className="text-gray-600">Manage customer inquiries and support tickets</p>
      </div>

      {/* Support Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tickets</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{tickets.length}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <HelpCircle className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Open Tickets</p>
              <p className="text-3xl font-bold text-red-600 mt-2">
                {tickets.filter(t => t.status === 'open').length}
              </p>
            </div>
            <div className="bg-red-100 p-3 rounded-lg">
              <Clock className="text-red-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Tickets</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">
                {tickets.filter(t => t.status === 'pending').length}
              </p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-lg">
              <MessageSquare className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Resolved Today</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {tickets.filter(t => t.status === 'resolved').length}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <CheckCircle className="text-green-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-700">Filter by status:</span>
          <div className="flex space-x-2">
            {['all', 'open', 'pending', 'resolved'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  filter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Support Tickets */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="divide-y">
          {filteredTickets.map((ticket) => (
            <div key={ticket.id} className="p-6 hover:bg-gray-50">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-3">
                    <span className="font-mono text-sm text-gray-600">{ticket.id}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                      {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)} Priority
                    </span>
                  </div>
                  
                  <h3 className="font-semibold text-gray-900 mb-2">{ticket.subject}</h3>
                  
                  <div className="mb-3">
                    <p className="text-gray-700 mb-2">{ticket.message}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span className="flex items-center space-x-1">
                        <Mail size={14} />
                        <span>{ticket.customer}</span>
                      </span>
                      <span>•</span>
                      <span>{ticket.email}</span>
                      <span>•</span>
                      <span>Created: {ticket.created}</span>
                      <span>•</span>
                      <span>Last reply: {ticket.lastReply}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  <button className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition text-sm">
                    Reply
                  </button>
                  {ticket.status !== 'resolved' && (
                    <button className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition text-sm">
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border rounded-lg p-4 text-center">
            <Mail className="mx-auto text-blue-600 mb-2" size={24} />
            <h4 className="font-medium text-gray-900 mb-1">Email Templates</h4>
            <p className="text-sm text-gray-600 mb-3">Manage response templates</p>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              Manage Templates
            </button>
          </div>
          
          <div className="border rounded-lg p-4 text-center">
            <Phone className="mx-auto text-green-600 mb-2" size={24} />
            <h4 className="font-medium text-gray-900 mb-1">Call Logs</h4>
            <p className="text-sm text-gray-600 mb-3">View customer call history</p>
            <button className="text-green-600 hover:text-green-700 text-sm font-medium">
              View Logs
            </button>
          </div>
          
          <div className="border rounded-lg p-4 text-center">
            <HelpCircle className="mx-auto text-purple-600 mb-2" size={24} />
            <h4 className="font-medium text-gray-900 mb-1">Knowledge Base</h4>
            <p className="text-sm text-gray-600 mb-3">Manage help articles</p>
            <button className="text-purple-600 hover:text-purple-700 text-sm font-medium">
              Edit Articles
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}