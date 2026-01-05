import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

interface Tenant {
  id: string;
  name: string;
  slug: string;
  plan_id: string;
  status: string;
  settings: any;
  created_at: string;
}

interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  billing_cycle: string;
}

interface Feature {
  id: string;
  name: string;
  description: string;
  feature_key: string;
  feature_type: string;
  category: string;
  enabled?: boolean;
  limit_value?: string;
}

interface TenantContextType {
  tenant: Tenant | null;
  plan: Plan | null;
  features: Feature[];
  loading: boolean;
  hasFeature: (featureKey: string) => boolean;
  getFeatureLimit: (featureKey: string) => string | null;
  refreshTenant: () => Promise<void>;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export const useTenant = () => {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
};

export const TenantProvider = ({ children }: { children: ReactNode }) => {
  const { profile } = useAuth();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTenantData = async () => {
    if (!profile?.tenant_id) {
      setLoading(false);
      return;
    }

    try {
      const { data: tenantData, error: tenantError } = await supabase
        .from('tenants')
        .select('*')
        .eq('id', profile.tenant_id)
        .maybeSingle();

      if (tenantError) throw tenantError;
      setTenant(tenantData);

      if (tenantData?.plan_id) {
        const { data: planData, error: planError } = await supabase
          .from('plans')
          .select('*')
          .eq('id', tenantData.plan_id)
          .maybeSingle();

        if (planError) throw planError;
        setPlan(planData);

        const { data: planFeatures, error: planFeaturesError } = await supabase
          .from('plan_features')
          .select(`
            enabled,
            limit_value,
            features (
              id,
              name,
              description,
              feature_key,
              feature_type,
              category
            )
          `)
          .eq('plan_id', tenantData.plan_id);

        if (planFeaturesError) throw planFeaturesError;

        const { data: overrides, error: overridesError } = await supabase
          .from('tenant_feature_overrides')
          .select(`
            enabled,
            limit_value,
            features (
              id,
              name,
              description,
              feature_key,
              feature_type,
              category
            )
          `)
          .eq('tenant_id', profile.tenant_id);

        if (overridesError) throw overridesError;

        const overrideMap = new Map(
          overrides?.map(o => [
            (o.features as any).feature_key,
            { enabled: o.enabled, limit_value: o.limit_value }
          ]) || []
        );

        const featuresWithOverrides = planFeatures?.map(pf => {
          const feature = pf.features as any;
          const override = overrideMap.get(feature.feature_key);
          return {
            ...feature,
            enabled: override ? override.enabled : pf.enabled,
            limit_value: override ? override.limit_value : pf.limit_value
          };
        }) || [];

        setFeatures(featuresWithOverrides);
      }
    } catch (error) {
      console.error('Error loading tenant data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTenantData();
  }, [profile?.tenant_id]);

  const hasFeature = (featureKey: string): boolean => {
    const feature = features.find(f => f.feature_key === featureKey);
    return feature?.enabled || false;
  };

  const getFeatureLimit = (featureKey: string): string | null => {
    const feature = features.find(f => f.feature_key === featureKey);
    return feature?.limit_value || null;
  };

  const refreshTenant = async () => {
    setLoading(true);
    await loadTenantData();
  };

  const value: TenantContextType = {
    tenant,
    plan,
    features,
    loading,
    hasFeature,
    getFeatureLimit,
    refreshTenant
  };

  return (
    <TenantContext.Provider value={value}>
      {children}
    </TenantContext.Provider>
  );
};
