import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Package, Plus, Edit, Trash2, Save, X, CheckCircle, XCircle, Info } from 'lucide-react';

interface AgencyPlan {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price_monthly: number;
  price_yearly: number;
  max_stores: number;
  max_staff_users: number;
  max_domains: number;
  max_storage_gb: number;
  enable_whitelabel: boolean;
  enable_custom_domain: boolean;
  enable_subdomain_stores: boolean;
  enable_ecommerce: boolean;
  enable_themes: boolean;
  enable_plugins: boolean;
  enable_ai_builder: boolean;
  enable_whatsapp_api: boolean;
  enable_advanced_analytics: boolean;
  enable_api_access: boolean;
  trial_days: number;
  is_active: boolean;
  sort_order: number;
}

export function AgencyPlansManager() {
  const [plans, setPlans] = useState<AgencyPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<AgencyPlan | null>(null);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('agency_plans')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setPlans(data || []);
    } catch (error) {
      console.error('Error loading plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const deletePlan = async (planId: string) => {
    if (!confirm('Are you sure you want to delete this plan?')) return;

    try {
      const { error } = await supabase
        .from('agency_plans')
        .delete()
        .eq('id', planId);

      if (error) throw error;
      alert('Plan deleted successfully');
      await loadPlans();
    } catch (error: any) {
      alert('Error deleting plan: ' + error.message);
    }
  };

  const togglePlanStatus = async (planId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('agency_plans')
        .update({ is_active: !currentStatus })
        .eq('id', planId);

      if (error) throw error;
      await loadPlans();
    } catch (error: any) {
      alert('Error updating plan status: ' + error.message);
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
          <h3 className="font-semibold text-blue-900 mb-1">Agency Plans Management</h3>
          <p className="text-sm text-blue-800">
            Create and manage subscription plans for agencies. Each plan defines limits (stores, users, domains, storage)
            and feature access (white-label, ecommerce, themes, plugins). Agencies can be assigned to these plans or have custom overrides.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Package className="text-blue-600" size={32} />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Agency Plans</h2>
            <p className="text-gray-600">{plans.length} plans configured</p>
          </div>
        </div>
        <button
          onClick={() => {
            setEditingPlan(null);
            setShowModal(true);
          }}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          <span>Create Plan</span>
        </button>
      </div>

      <div className="grid gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`bg-white rounded-xl shadow-sm border-2 p-6 ${
              plan.is_active ? 'border-green-200' : 'border-gray-200'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                  {plan.is_active ? (
                    <span className="flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                      <CheckCircle size={14} />
                      <span>Active</span>
                    </span>
                  ) : (
                    <span className="flex items-center space-x-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-semibold">
                      <XCircle size={14} />
                      <span>Inactive</span>
                    </span>
                  )}
                </div>
                {plan.description && <p className="text-sm text-gray-600 mb-2">{plan.description}</p>}
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span className="font-semibold text-lg text-gray-900">
                    ${plan.price_monthly}/mo
                  </span>
                  <span>or ${plan.price_yearly}/year</span>
                  {plan.trial_days > 0 && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold">
                      {plan.trial_days} days trial
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => togglePlanStatus(plan.id, plan.is_active)}
                  className={`px-3 py-2 rounded-lg transition text-sm ${
                    plan.is_active
                      ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {plan.is_active ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  onClick={() => {
                    setEditingPlan(plan);
                    setShowModal(true);
                  }}
                  className="flex items-center space-x-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                >
                  <Edit size={16} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => deletePlan(plan.id)}
                  className="flex items-center space-x-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-xs text-gray-600 mb-1">Max Stores</p>
                <p className="font-semibold text-gray-900">{plan.max_stores}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-1">Max Staff</p>
                <p className="font-semibold text-gray-900">{plan.max_staff_users}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-1">Max Domains</p>
                <p className="font-semibold text-gray-900">{plan.max_domains}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-1">Storage</p>
                <p className="font-semibold text-gray-900">{plan.max_storage_gb} GB</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              <FeatureBadge label="White-Label" enabled={plan.enable_whitelabel} />
              <FeatureBadge label="Custom Domain" enabled={plan.enable_custom_domain} />
              <FeatureBadge label="Subdomain Stores" enabled={plan.enable_subdomain_stores} />
              <FeatureBadge label="Ecommerce" enabled={plan.enable_ecommerce} />
              <FeatureBadge label="Themes" enabled={plan.enable_themes} />
              <FeatureBadge label="Plugins" enabled={plan.enable_plugins} />
              <FeatureBadge label="AI Builder" enabled={plan.enable_ai_builder} />
              <FeatureBadge label="WhatsApp API" enabled={plan.enable_whatsapp_api} />
              <FeatureBadge label="Advanced Analytics" enabled={plan.enable_advanced_analytics} />
              <FeatureBadge label="API Access" enabled={plan.enable_api_access} />
            </div>
          </div>
        ))}

        {plans.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <Package className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600">No plans created yet</p>
          </div>
        )}
      </div>

      {showModal && (
        <PlanModal
          plan={editingPlan}
          onClose={() => {
            setShowModal(false);
            setEditingPlan(null);
          }}
          onSave={loadPlans}
        />
      )}
    </div>
  );
}

function FeatureBadge({ label, enabled }: { label: string; enabled: boolean }) {
  return (
    <div
      className={`px-2 py-1 rounded text-xs font-medium ${
        enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
      }`}
    >
      {label}
    </div>
  );
}

function PlanModal({
  plan,
  onClose,
  onSave,
}: {
  plan: AgencyPlan | null;
  onClose: () => void;
  onSave: () => void;
}) {
  const [formData, setFormData] = useState({
    name: plan?.name || '',
    slug: plan?.slug || '',
    description: plan?.description || '',
    price_monthly: plan?.price_monthly || 0,
    price_yearly: plan?.price_yearly || 0,
    max_stores: plan?.max_stores || 1,
    max_staff_users: plan?.max_staff_users || 1,
    max_domains: plan?.max_domains || 0,
    max_storage_gb: plan?.max_storage_gb || 5,
    enable_whitelabel: plan?.enable_whitelabel || false,
    enable_custom_domain: plan?.enable_custom_domain || false,
    enable_subdomain_stores: plan?.enable_subdomain_stores || false,
    enable_ecommerce: plan?.enable_ecommerce || true,
    enable_themes: plan?.enable_themes || false,
    enable_plugins: plan?.enable_plugins || false,
    enable_ai_builder: plan?.enable_ai_builder || false,
    enable_whatsapp_api: plan?.enable_whatsapp_api || false,
    enable_advanced_analytics: plan?.enable_advanced_analytics || false,
    enable_api_access: plan?.enable_api_access || false,
    trial_days: plan?.trial_days || 0,
    sort_order: plan?.sort_order || 0,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!formData.name || !formData.slug) {
      alert('Name and slug are required');
      return;
    }

    setSaving(true);
    try {
      const planData = {
        ...formData,
        slug: formData.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
        updated_at: new Date().toISOString(),
      };

      if (plan) {
        const { error } = await supabase
          .from('agency_plans')
          .update(planData)
          .eq('id', plan.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('agency_plans')
          .insert([{ ...planData, created_at: new Date().toISOString(), is_active: true }]);

        if (error) throw error;
      }

      alert('Plan saved successfully!');
      onSave();
      onClose();
    } catch (error: any) {
      alert('Error saving plan: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={onClose} />
      <div className="fixed inset-4 bg-white rounded-xl shadow-2xl z-50 flex flex-col max-w-5xl mx-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-2xl font-bold text-gray-900">
            {plan ? 'Edit Plan' : 'Create New Plan'}
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Plan Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Professional"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Slug <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="professional"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows={2}
                placeholder="For growing agencies"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Monthly Price ($)</label>
              <input
                type="number"
                value={formData.price_monthly}
                onChange={(e) => setFormData({ ...formData, price_monthly: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Yearly Price ($)</label>
              <input
                type="number"
                value={formData.price_yearly}
                onChange={(e) => setFormData({ ...formData, price_yearly: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Max Stores</label>
              <input
                type="number"
                value={formData.max_stores}
                onChange={(e) => setFormData({ ...formData, max_stores: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Max Staff Users</label>
              <input
                type="number"
                value={formData.max_staff_users}
                onChange={(e) => setFormData({ ...formData, max_staff_users: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Max Domains</label>
              <input
                type="number"
                value={formData.max_domains}
                onChange={(e) => setFormData({ ...formData, max_domains: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Max Storage (GB)</label>
              <input
                type="number"
                value={formData.max_storage_gb}
                onChange={(e) => setFormData({ ...formData, max_storage_gb: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Trial Days</label>
              <input
                type="number"
                value={formData.trial_days}
                onChange={(e) => setFormData({ ...formData, trial_days: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort Order</label>
              <input
                type="number"
                value={formData.sort_order}
                onChange={(e) => setFormData({ ...formData, sort_order: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="border-t pt-6">
            <h4 className="font-semibold text-gray-900 mb-4">Feature Access</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { key: 'enable_whitelabel', label: 'White-Label' },
                { key: 'enable_custom_domain', label: 'Custom Domain' },
                { key: 'enable_subdomain_stores', label: 'Subdomain Stores' },
                { key: 'enable_ecommerce', label: 'Ecommerce' },
                { key: 'enable_themes', label: 'Themes' },
                { key: 'enable_plugins', label: 'Plugins' },
                { key: 'enable_ai_builder', label: 'AI Builder' },
                { key: 'enable_whatsapp_api', label: 'WhatsApp API' },
                { key: 'enable_advanced_analytics', label: 'Advanced Analytics' },
                { key: 'enable_api_access', label: 'API Access' },
              ].map((feature) => (
                <label key={feature.key} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={formData[feature.key as keyof typeof formData] as boolean}
                    onChange={(e) => setFormData({ ...formData, [feature.key]: e.target.checked })}
                    className="w-5 h-5 text-blue-600 rounded"
                  />
                  <span className="text-sm font-medium text-gray-700">{feature.label}</span>
                </label>
              ))}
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
            <span>{saving ? 'Saving...' : 'Save Plan'}</span>
          </button>
        </div>
      </div>
    </>
  );
}
