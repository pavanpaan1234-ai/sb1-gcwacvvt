import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Edit, ToggleLeft, ToggleRight, Info } from 'lucide-react';

interface Feature {
  id: string;
  name: string;
  description: string;
  feature_key: string;
  feature_type: string;
  category: string;
}

interface Plan {
  id: string;
  name: string;
}

interface PlanFeature {
  plan_id: string;
  feature_id: string;
  enabled: boolean;
  limit_value: string | null;
}

export const FeaturesManager = () => {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [planFeatures, setPlanFeatures] = useState<PlanFeature[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFeature, setEditingFeature] = useState<Feature | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    feature_key: '',
    feature_type: 'boolean',
    category: 'general'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [featuresRes, plansRes, planFeaturesRes] = await Promise.all([
        supabase.from('features').select('*').order('category, name'),
        supabase.from('plans').select('id, name').eq('is_active', true).order('display_order'),
        supabase.from('plan_features').select('*')
      ]);

      if (featuresRes.error) throw featuresRes.error;
      if (plansRes.error) throw plansRes.error;
      if (planFeaturesRes.error) throw planFeaturesRes.error;

      setFeatures(featuresRes.data || []);
      setPlans(plansRes.data || []);
      setPlanFeatures(planFeaturesRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingFeature) {
        const { error } = await supabase
          .from('features')
          .update(formData)
          .eq('id', editingFeature.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('features')
          .insert([formData]);

        if (error) throw error;
      }

      setShowModal(false);
      setEditingFeature(null);
      setFormData({
        name: '',
        description: '',
        feature_key: '',
        feature_type: 'boolean',
        category: 'general'
      });
      loadData();
    } catch (error: any) {
      alert('Error saving feature: ' + error.message);
    }
  };

  const handleEdit = (feature: Feature) => {
    setEditingFeature(feature);
    setFormData({
      name: feature.name,
      description: feature.description,
      feature_key: feature.feature_key,
      feature_type: feature.feature_type,
      category: feature.category
    });
    setShowModal(true);
  };

  const togglePlanFeature = async (planId: string, featureId: string) => {
    const existing = planFeatures.find(
      pf => pf.plan_id === planId && pf.feature_id === featureId
    );

    try {
      if (existing) {
        const { error } = await supabase
          .from('plan_features')
          .update({ enabled: !existing.enabled })
          .eq('plan_id', planId)
          .eq('feature_id', featureId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('plan_features')
          .insert([{ plan_id: planId, feature_id: featureId, enabled: true }]);

        if (error) throw error;
      }

      loadData();
    } catch (error: any) {
      alert('Error toggling feature: ' + error.message);
    }
  };

  const updateFeatureLimit = async (planId: string, featureId: string, limitValue: string) => {
    try {
      const existing = planFeatures.find(
        pf => pf.plan_id === planId && pf.feature_id === featureId
      );

      if (existing) {
        const { error } = await supabase
          .from('plan_features')
          .update({ limit_value: limitValue || null })
          .eq('plan_id', planId)
          .eq('feature_id', featureId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('plan_features')
          .insert([{ plan_id: planId, feature_id: featureId, enabled: true, limit_value: limitValue || null }]);

        if (error) throw error;
      }

      loadData();
    } catch (error: any) {
      alert('Error updating limit: ' + error.message);
    }
  };

  const getPlanFeature = (planId: string, featureId: string) => {
    return planFeatures.find(pf => pf.plan_id === planId && pf.feature_id === featureId);
  };

  const groupedFeatures = features.reduce((acc, feature) => {
    if (!acc[feature.category]) {
      acc[feature.category] = [];
    }
    acc[feature.category].push(feature);
    return acc;
  }, {} as Record<string, Feature[]>);

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start space-x-3">
        <Info className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
        <div>
          <h3 className="font-semibold text-blue-900 mb-1">Features Management</h3>
          <p className="text-sm text-blue-800">
            Define platform features that can be enabled or disabled for different subscription plans. Features can be boolean (on/off) or have numeric limits (e.g., max products: 100).
            Use categories to organize features (General, Products, Orders, Marketing, Analytics, Support, etc.) and assign them to specific plans using the toggle controls.
          </p>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Features & Plan Toggles</h2>
          <p className="text-gray-600">Manage features and assign them to plans</p>
        </div>
        <button
          onClick={() => {
            setEditingFeature(null);
            setFormData({
              name: '',
              description: '',
              feature_key: '',
              feature_type: 'boolean',
              category: 'general'
            });
            setShowModal(true);
          }}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          <span>Add Feature</span>
        </button>
      </div>

      <div className="space-y-8">
        {Object.entries(groupedFeatures).map(([category, categoryFeatures]) => (
          <div key={category} className="bg-white rounded-lg shadow overflow-hidden">
            <div className="bg-gray-50 px-6 py-3 border-b">
              <h3 className="text-lg font-semibold text-gray-900 capitalize">{category}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/4">
                      Feature
                    </th>
                    {plans.map(plan => (
                      <th key={plan.id} className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {plan.name}
                      </th>
                    ))}
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {categoryFeatures.map(feature => (
                    <tr key={feature.id}>
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-medium text-gray-900">{feature.name}</div>
                          <div className="text-xs text-gray-500">{feature.feature_key}</div>
                          {feature.description && (
                            <div className="text-sm text-gray-600 mt-1">{feature.description}</div>
                          )}
                        </div>
                      </td>
                      {plans.map(plan => {
                        const planFeature = getPlanFeature(plan.id, feature.id);
                        const isEnabled = planFeature?.enabled || false;

                        return (
                          <td key={plan.id} className="px-6 py-4">
                            <div className="flex flex-col items-center space-y-2">
                              <button
                                onClick={() => togglePlanFeature(plan.id, feature.id)}
                                className="focus:outline-none"
                              >
                                {isEnabled ? (
                                  <ToggleRight size={32} className="text-green-600" />
                                ) : (
                                  <ToggleLeft size={32} className="text-gray-300" />
                                )}
                              </button>
                              {feature.feature_type === 'numeric' && isEnabled && (
                                <input
                                  type="text"
                                  placeholder="Limit"
                                  defaultValue={planFeature?.limit_value || ''}
                                  onBlur={(e) => updateFeatureLimit(plan.id, feature.id, e.target.value)}
                                  className="w-20 px-2 py-1 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                              )}
                            </div>
                          </td>
                        );
                      })}
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleEdit(feature)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Edit size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              {editingFeature ? 'Edit Feature' : 'Add New Feature'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Feature Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Feature Key
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.feature_key}
                    onChange={(e) => setFormData({ ...formData, feature_key: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_') })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="feature_key"
                    disabled={!!editingFeature}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Type
                    </label>
                    <select
                      value={formData.feature_type}
                      onChange={(e) => setFormData({ ...formData, feature_type: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="boolean">Boolean</option>
                      <option value="numeric">Numeric</option>
                      <option value="text">Text</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value.toLowerCase() })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
              <div className="mt-6 flex space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingFeature(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  {editingFeature ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
