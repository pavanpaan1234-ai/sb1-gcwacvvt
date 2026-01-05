import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { getWebhookUrl } from '../../lib/whatsapp';
import {
  MessageSquare,
  Send,
  Users,
  TrendingUp,
  CheckCircle,
  Clock,
  XCircle,
  BarChart3,
  Calendar,
  Copy,
  ExternalLink,
  AlertCircle,
  Activity
} from 'lucide-react';

interface DashboardStats {
  total_messages_sent: number;
  total_messages_received: number;
  total_contacts: number;
  active_campaigns: number;
  approved_templates: number;
  messages_delivered: number;
  messages_read: number;
  messages_failed: number;
  today_sent: number;
  today_received: number;
  this_week_sent: number;
  this_month_sent: number;
}

interface RecentActivity {
  id: string;
  type: string;
  message: string;
  timestamp: string;
  status: string;
}

export function WhatsAppDashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, [profile?.tenant_id]);

  const loadDashboardData = async () => {
    if (!profile?.tenant_id) return;

    setLoading(true);
    try {
      await Promise.all([
        loadStats(),
        loadRecentActivity(),
        loadConfig(),
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    if (!profile?.tenant_id) return;

    const today = new Date().toISOString().split('T')[0];
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

    const [
      messagesResult,
      contactsResult,
      campaignsResult,
      templatesResult,
      todayStatsResult,
      weekStatsResult,
      monthStatsResult,
    ] = await Promise.all([
      supabase.from('whatsapp_messages').select('direction, status', { count: 'exact', head: true }).eq('tenant_id', profile.tenant_id),
      supabase.from('whatsapp_contacts').select('*', { count: 'exact', head: true }).eq('tenant_id', profile.tenant_id),
      supabase.from('whatsapp_campaigns').select('*', { count: 'exact', head: true }).eq('tenant_id', profile.tenant_id).in('status', ['in_progress', 'scheduled']),
      supabase.from('whatsapp_message_templates').select('*', { count: 'exact', head: true }).eq('tenant_id', profile.tenant_id).eq('status', 'approved'),
      supabase.from('whatsapp_usage_stats').select('*').eq('tenant_id', profile.tenant_id).eq('date', today).maybeSingle(),
      supabase.from('whatsapp_messages').select('*', { count: 'exact', head: true }).eq('tenant_id', profile.tenant_id).eq('direction', 'outbound').gte('created_at', weekAgo),
      supabase.from('whatsapp_messages').select('*', { count: 'exact', head: true }).eq('tenant_id', profile.tenant_id).eq('direction', 'outbound').gte('created_at', monthAgo),
    ]);

    const todayStats = todayStatsResult.data || {
      messages_sent: 0,
      messages_received: 0,
      messages_delivered: 0,
      messages_read: 0,
      messages_failed: 0,
    };

    setStats({
      total_messages_sent: messagesResult.count || 0,
      total_messages_received: messagesResult.count || 0,
      total_contacts: contactsResult.count || 0,
      active_campaigns: campaignsResult.count || 0,
      approved_templates: templatesResult.count || 0,
      messages_delivered: todayStats.messages_delivered || 0,
      messages_read: todayStats.messages_read || 0,
      messages_failed: todayStats.messages_failed || 0,
      today_sent: todayStats.messages_sent || 0,
      today_received: todayStats.messages_received || 0,
      this_week_sent: weekStatsResult.count || 0,
      this_month_sent: monthStatsResult.count || 0,
    });
  };

  const loadRecentActivity = async () => {
    if (!profile?.tenant_id) return;

    const { data: messages } = await supabase
      .from('whatsapp_messages')
      .select('*')
      .eq('tenant_id', profile.tenant_id)
      .order('created_at', { ascending: false })
      .limit(10);

    if (messages) {
      const activities: RecentActivity[] = messages.map((msg) => ({
        id: msg.id,
        type: msg.direction === 'outbound' ? 'sent' : 'received',
        message: msg.direction === 'outbound'
          ? `Sent message to ${msg.to_number}`
          : `Received message from ${msg.from_number}`,
        timestamp: msg.created_at,
        status: msg.status,
      }));
      setRecentActivity(activities);
    }
  };

  const loadConfig = async () => {
    if (!profile?.tenant_id) return;

    const { data } = await supabase
      .from('whatsapp_config')
      .select('*')
      .eq('tenant_id', profile.tenant_id)
      .maybeSingle();

    setConfig(data);
  };

  const copyWebhookUrl = () => {
    const webhookUrl = getWebhookUrl();
    navigator.clipboard.writeText(webhookUrl);
    setCopiedWebhook(true);
    setTimeout(() => setCopiedWebhook(false), 2000);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <Send className="text-blue-600" size={16} />;
      case 'delivered':
        return <CheckCircle className="text-green-600" size={16} />;
      case 'read':
        return <CheckCircle className="text-purple-600" size={16} />;
      case 'failed':
        return <XCircle className="text-red-600" size={16} />;
      default:
        return <Clock className="text-gray-600" size={16} />;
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
        <div>
          <h2 className="text-3xl font-bold text-gray-900">WhatsApp Dashboard</h2>
          <p className="text-gray-600 mt-1">Monitor your WhatsApp business messaging</p>
        </div>
        {config?.is_enabled ? (
          <div className="flex items-center space-x-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg">
            <Activity size={20} />
            <span className="font-semibold">Active</span>
          </div>
        ) : (
          <div className="flex items-center space-x-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg">
            <AlertCircle size={20} />
            <span className="font-semibold">Not Configured</span>
          </div>
        )}
      </div>

      {!config?.is_enabled && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <h3 className="font-semibold text-yellow-900 mb-1">WhatsApp Not Configured</h3>
              <p className="text-sm text-yellow-800 mb-2">
                Set up your WhatsApp Business API to start sending and receiving messages.
              </p>
              <a
                href="#"
                className="text-sm text-yellow-900 underline font-semibold"
              >
                Configure WhatsApp →
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <MessageSquare size={32} />
            <div className="text-right">
              <p className="text-blue-100 text-sm">Today</p>
              <p className="text-3xl font-bold">{stats?.today_sent || 0}</p>
            </div>
          </div>
          <p className="text-blue-100">Messages Sent</p>
          <div className="mt-2 pt-2 border-t border-blue-400 text-sm">
            <p>Week: {stats?.this_week_sent || 0} | Month: {stats?.this_month_sent || 0}</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <Users size={32} />
            <div className="text-right">
              <p className="text-green-100 text-sm">Total</p>
              <p className="text-3xl font-bold">{stats?.total_contacts || 0}</p>
            </div>
          </div>
          <p className="text-green-100">Contacts</p>
          <div className="mt-2 pt-2 border-t border-green-400 text-sm">
            <p>Engaged and active contacts</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <TrendingUp size={32} />
            <div className="text-right">
              <p className="text-purple-100 text-sm">Delivery Rate</p>
              <p className="text-3xl font-bold">
                {stats?.today_sent ? Math.round((stats.messages_delivered / stats.today_sent) * 100) : 0}%
              </p>
            </div>
          </div>
          <p className="text-purple-100">Performance</p>
          <div className="mt-2 pt-2 border-t border-purple-400 text-sm">
            <p>Read: {stats?.messages_read || 0} | Failed: {stats?.messages_failed || 0}</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <BarChart3 size={32} />
            <div className="text-right">
              <p className="text-orange-100 text-sm">Active</p>
              <p className="text-3xl font-bold">{stats?.active_campaigns || 0}</p>
            </div>
          </div>
          <p className="text-orange-100">Campaigns</p>
          <div className="mt-2 pt-2 border-t border-orange-400 text-sm">
            <p>Templates: {stats?.approved_templates || 0}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white rounded-xl shadow-sm border">
          <div className="p-6 border-b">
            <h3 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
              <Activity size={24} className="text-blue-600" />
              <span>Recent Activity</span>
            </h3>
          </div>
          <div className="divide-y max-h-96 overflow-auto">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="p-4 hover:bg-gray-50 transition">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    {getStatusIcon(activity.status)}
                    <div className="flex-1">
                      <p className="text-sm text-gray-900 font-medium">{activity.message}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(activity.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    activity.status === 'delivered' ? 'bg-green-100 text-green-700' :
                    activity.status === 'read' ? 'bg-purple-100 text-purple-700' :
                    activity.status === 'failed' ? 'bg-red-100 text-red-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {activity.status}
                  </span>
                </div>
              </div>
            ))}
            {recentActivity.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                <Activity className="mx-auto mb-2" size={48} />
                <p>No recent activity</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <a
                href="#"
                className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition"
              >
                <Send className="text-blue-600" size={20} />
                <span className="text-sm font-semibold text-gray-900">Send Message</span>
              </a>
              <a
                href="#"
                className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg hover:bg-green-100 transition"
              >
                <Users className="text-green-600" size={20} />
                <span className="text-sm font-semibold text-gray-900">View Contacts</span>
              </a>
              <a
                href="#"
                className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition"
              >
                <BarChart3 className="text-purple-600" size={20} />
                <span className="text-sm font-semibold text-gray-900">Create Campaign</span>
              </a>
              <a
                href="#"
                className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg hover:bg-orange-100 transition"
              >
                <Calendar className="text-orange-600" size={20} />
                <span className="text-sm font-semibold text-gray-900">View Analytics</span>
              </a>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-2 mb-3">
              <ExternalLink className="text-blue-600 flex-shrink-0 mt-0.5" size={18} />
              <div className="flex-1">
                <h4 className="font-semibold text-blue-900 text-sm mb-1">Webhook URL</h4>
                <p className="text-xs text-blue-800 mb-2">Configure this in WhatsApp Business</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={getWebhookUrl()}
                readOnly
                className="flex-1 px-2 py-1 bg-white border rounded text-xs"
              />
              <button
                onClick={copyWebhookUrl}
                className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
              >
                {copiedWebhook ? <CheckCircle size={14} /> : <Copy size={14} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Message Status</h3>
            <CheckCircle className="text-green-600" size={24} />
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Delivered</span>
              <span className="text-lg font-bold text-green-600">{stats?.messages_delivered || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Read</span>
              <span className="text-lg font-bold text-purple-600">{stats?.messages_read || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Failed</span>
              <span className="text-lg font-bold text-red-600">{stats?.messages_failed || 0}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Message Volume</h3>
            <TrendingUp className="text-blue-600" size={24} />
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Today</span>
              <span className="text-lg font-bold text-blue-600">{stats?.today_sent || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">This Week</span>
              <span className="text-lg font-bold text-green-600">{stats?.this_week_sent || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">This Month</span>
              <span className="text-lg font-bold text-purple-600">{stats?.this_month_sent || 0}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Resources</h3>
            <BarChart3 className="text-orange-600" size={24} />
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Contacts</span>
              <span className="text-lg font-bold text-orange-600">{stats?.total_contacts || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Templates</span>
              <span className="text-lg font-bold text-green-600">{stats?.approved_templates || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Campaigns</span>
              <span className="text-lg font-bold text-blue-600">{stats?.active_campaigns || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
