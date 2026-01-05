import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { ToggleLeft, ToggleRight, X } from 'lucide-react';

interface Tenant {
  id: string;
  name: string;
  slug: string;
  plan?: { name: string };
}

interface Feature {
  id: string;
  name: string;
  description: string;
  feature_key: string;
  feature_type: string;
  category: string;
}

interface TenantFeatureOverride {
  id: string;
  tenant_id: string;
  feature_id: string;
  enabled: boolean;
  limit_value: string | null;
}

export const TenantFeaturesManager = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [overrides, setOverrides] = useState<TenantFeatureOverride[]>([]);
  const [selectedTenant, setSelectedTenant] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedTenant) {
      loadOverrides();
    }
  }, [selectedTenant]);

  const loadData = async () => {
    try {
      const [tenantsRes, featuresRes] = await Promise.all([
        supabase
          .from('tenants')
          .select('id, name, slug, plan:plans(name)')
          .order('name'),
        supabase
          .from('features')
          .select('*')
          .order('category, name')
      ]);

      if (tenantsRes.error) throw tenantsRes.error;
      if (featuresRes.error) throw featuresRes.error;

      setTenants(tenantsRes.data || []);
      setFeatures(featuresRes.data || []);

      if (tenantsRes.data && tenantsRes.data.length > 0) {
        setSelectedTenant(tenantsRes.data[0].id);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadOverrides = async () => {
    if (!selectedTenant) return;

    try {
      const { data, error } = await supabase
        .from('tenant_feature_overrides')
        .select('*')
        .eq('tenant_id', selectedTenant);

      if (error) throw error;
      setOverrides(data || []);
    } catch (error) {
      console.error('Error loading overrides:', error);
    }
  };

  const getOverride = (featureId: string) => {
    return overrides.find(o => o.feature_id === featureId);
  };

  const toggleFeature = async (featureId: string) => {
    if (!selectedTenant) return;

    const existing = getOverride(featureId);

    try {
      if (existing) {
        const { error } = await supabase
          .from('tenant_feature_overrides')
          .update({ enabled: !existing.enabled })
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('tenant_feature_overrides')
          .insert([{
            tenant_id: selectedTenant,
            feature_id: featureId,
            enabled: true
          }]);

        if (error) throw error;
      }

      loadOverrides();
    } catch (error: any) {
      alert('Error toggling feature: ' + error.message);
    }
  };

  const updateLimit = async (featureId: string, limitValue: string) => {
    if (!selectedTenant) return;

    const existing = getOverride(featureId);

    try {
      if (existing) {
        const { error } = await supabase
          .from('tenant_feature_overrides')
          .update({ limit_value: limitValue || null })
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('tenant_feature_overrides')
          .insert([{
            tenant_id: selectedTenant,
            feature_id: featureId,
            enabled: true,
            limit_value: limitValue || null
          }]);

        if (error) throw error;
      }

      loadOverrides();
    } catch (error: any) {
      alert('Error updating limit: ' + error.message);
    }
  };

  const removeOverride = async (overrideId: string) => {
    try {
      const { error } = await supabase
        .from('tenant_feature_overrides')
        .delete()
        .eq('id', overrideId);

      if (error) throw error;
      loadOverrides();
    } catch (error: any) {
      alert('Error removing override: ' + error.message);
    }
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

  const selectedTenantData = tenants.find(t => t.id === selectedTenant);

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Tenant Feature Overrides</h2>
            <p className="text-gray-600">Override plan features for specific tenants</p>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Tenant
          </label>
          <select
            value={selectedTenant}
            onChange={(e) => setSelectedTenant(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {tenants.map(tenant => (
              <option key={tenant.id} value={tenant.id}>
                {tenant.name} ({tenant.slug}) - Plan: {tenant.plan?.name || 'No Plan'}
              </option>
            ))}
          </select>
        </div>

        {selectedTenantData && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Tenant:</span>
                <span className="ml-2 font-medium">{selectedTenantData.name}</span>
              </div>
              <div>
                <span className="text-gray-600">Slug:</span>
                <span className="ml-2 font-medium">{selectedTenantData.slug}</span>
              </div>
              <div>
                <span className="text-gray-600">Plan:</span>
                <span className="ml-2 font-medium">{selectedTenantData.plan?.name || 'No Plan'}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {Object.entries(groupedFeatures).map(([category, categoryFeatures]) => (
          <div key={category} className="bg-white rounded-lg shadow overflow-hidden">
            <div className="bg-gray-50 px-6 py-3 border-b">
              <h3 className="text-lg font-semibold text-gray-900 capitalize">{category}</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {categoryFeatures.map(feature => {
                const override = getOverride(feature.id);
                const hasOverride = !!override;
                const isEnabled = override?.enabled || false;

                return (
                  <div key={feature.id} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <div>
                            <div className="font-medium text-gray-900">{feature.name}</div>
                            <div className="text-xs text-gray-500">{feature.feature_key}</div>
                            {feature.description && (
                              <div className="text-sm text-gray-600 mt-1">{feature.description}</div>
                            )}
                          </div>
                          {hasOverride && (
                            <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded">
                              Overridden
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-4">
                        {feature.feature_type === 'numeric' && hasOverride && isEnabled && (
                          <input
                            type="text"
                            placeholder="Limit"
                            defaultValue={override?.limit_value || ''}
                            onBlur={(e) => updateLimit(feature.id, e.target.value)}
                            className="w-24 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        )}

                        <button
                          onClick={() => toggleFeature(feature.id)}
                          className="focus:outline-none"
                        >
                          {hasOverride && isEnabled ? (
                            <ToggleRight size={32} className="text-green-600" />
                          ) : hasOverride && !isEnabled ? (
                            <ToggleLeft size={32} className="text-red-600" />
                          ) : (
                            <ToggleLeft size={32} className="text-gray-300" />
                          )}
                        </button>

                        {hasOverride && (
                          <button
                            onClick={() => removeOverride(override.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Remove override (use plan default)"
                          >
                            <X size={20} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-medium text-yellow-900 mb-2">About Overrides</h4>
        <ul className="text-sm text-yellow-800 space-y-1">
          <li>Overrides take precedence over plan features</li>
          <li>Green toggle = feature is enabled for this tenant</li>
          <li>Red toggle = feature is explicitly disabled for this tenant</li>
          <li>Gray toggle = using plan default (no override)</li>
          <li>Click X to remove override and revert to plan default</li>
        </ul>
      </div>
    </div>
  );
};
