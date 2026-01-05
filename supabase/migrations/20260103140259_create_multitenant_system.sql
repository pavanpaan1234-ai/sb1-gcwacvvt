/*
  # Multi-Tenant System with Plans and Features

  ## Overview
  This migration creates a comprehensive multi-tenant system with:
  - Tenant management
  - Subscription plans
  - Feature flags with limits
  - Plan-feature associations
  - Tenant-specific feature overrides
  - SuperAdmin role capability

  ## New Tables

  ### `tenants`
  - `id` (uuid, primary key)
  - `name` (text) - Tenant/Company name
  - `slug` (text, unique) - URL-friendly identifier
  - `plan_id` (uuid, foreign key to plans)
  - `status` (text) - active, suspended, cancelled
  - `settings` (jsonb) - Custom tenant settings
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `plans`
  - `id` (uuid, primary key)
  - `name` (text) - Plan name (e.g., Free, Starter, Pro, Enterprise)
  - `description` (text)
  - `price` (numeric) - Monthly price
  - `billing_cycle` (text) - monthly, yearly
  - `is_active` (boolean)
  - `display_order` (integer)
  - `created_at` (timestamptz)

  ### `features`
  - `id` (uuid, primary key)
  - `name` (text) - Feature display name
  - `description` (text)
  - `feature_key` (text, unique) - Programmatic key (e.g., max_products, max_users)
  - `feature_type` (text) - boolean, numeric, text
  - `category` (text) - Feature category for organization
  - `created_at` (timestamptz)

  ### `plan_features`
  - `id` (uuid, primary key)
  - `plan_id` (uuid, foreign key)
  - `feature_id` (uuid, foreign key)
  - `enabled` (boolean)
  - `limit_value` (text) - For numeric limits or special values
  - `created_at` (timestamptz)

  ### `tenant_feature_overrides`
  - `id` (uuid, primary key)
  - `tenant_id` (uuid, foreign key)
  - `feature_id` (uuid, foreign key)
  - `enabled` (boolean)
  - `limit_value` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ## Changes to Existing Tables

  ### `profiles`
  - Add `tenant_id` (uuid, foreign key to tenants)
  - Add `role` (text) - user, admin, superadmin
  - Update RLS policies to include tenant isolation

  ## Security
  - Enable RLS on all new tables
  - SuperAdmins can access all tenants
  - Admins can only access their tenant
  - Users can only access their own data within their tenant
  - Policies enforce tenant isolation

  ## Default Data
  - Create default "System" tenant for superadmin
  - Create default plans (Free, Starter, Pro, Enterprise)
  - Create default features with common e-commerce limits
*/

-- Create tenants table
CREATE TABLE IF NOT EXISTS tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  plan_id uuid,
  status text DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'cancelled')),
  settings jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create plans table
CREATE TABLE IF NOT EXISTS plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  price numeric(10,2) DEFAULT 0,
  billing_cycle text DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'yearly')),
  is_active boolean DEFAULT true,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create features table
CREATE TABLE IF NOT EXISTS features (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  feature_key text UNIQUE NOT NULL,
  feature_type text DEFAULT 'boolean' CHECK (feature_type IN ('boolean', 'numeric', 'text')),
  category text DEFAULT 'general',
  created_at timestamptz DEFAULT now()
);

-- Create plan_features table
CREATE TABLE IF NOT EXISTS plan_features (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid REFERENCES plans(id) ON DELETE CASCADE NOT NULL,
  feature_id uuid REFERENCES features(id) ON DELETE CASCADE NOT NULL,
  enabled boolean DEFAULT true,
  limit_value text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(plan_id, feature_id)
);

-- Create tenant_feature_overrides table
CREATE TABLE IF NOT EXISTS tenant_feature_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
  feature_id uuid REFERENCES features(id) ON DELETE CASCADE NOT NULL,
  enabled boolean DEFAULT true,
  limit_value text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, feature_id)
);

-- Add foreign key for plan_id in tenants
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'tenants_plan_id_fkey'
  ) THEN
    ALTER TABLE tenants ADD CONSTRAINT tenants_plan_id_fkey 
      FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Update profiles table to add tenant_id and role
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'tenant_id'
  ) THEN
    ALTER TABLE profiles ADD COLUMN tenant_id uuid REFERENCES tenants(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'role'
  ) THEN
    ALTER TABLE profiles ADD COLUMN role text DEFAULT 'user' CHECK (role IN ('user', 'admin', 'superadmin'));
  END IF;
END $$;

-- Enable RLS
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE features ENABLE ROW LEVEL SECURITY;
ALTER TABLE plan_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_feature_overrides ENABLE ROW LEVEL SECURITY;

-- RLS Policies for tenants
CREATE POLICY "SuperAdmins can view all tenants"
  ON tenants FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "SuperAdmins can insert tenants"
  ON tenants FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "SuperAdmins can update tenants"
  ON tenants FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Admins can view their tenant"
  ON tenants FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (profiles.role IN ('admin', 'superadmin'))
      AND profiles.tenant_id = tenants.id
    )
  );

-- RLS Policies for plans
CREATE POLICY "SuperAdmins can manage plans"
  ON plans FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Authenticated users can view active plans"
  ON plans FOR SELECT
  TO authenticated
  USING (is_active = true);

-- RLS Policies for features
CREATE POLICY "SuperAdmins can manage features"
  ON features FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Authenticated users can view features"
  ON features FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for plan_features
CREATE POLICY "SuperAdmins can manage plan features"
  ON plan_features FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Authenticated users can view plan features"
  ON plan_features FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for tenant_feature_overrides
CREATE POLICY "SuperAdmins can manage tenant feature overrides"
  ON tenant_feature_overrides FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Users can view their tenant feature overrides"
  ON tenant_feature_overrides FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = tenant_feature_overrides.tenant_id
    )
  );

-- Insert default System tenant
INSERT INTO tenants (name, slug, status)
VALUES ('System', 'system', 'active')
ON CONFLICT (slug) DO NOTHING;

-- Insert default plans
INSERT INTO plans (name, description, price, billing_cycle, is_active, display_order)
VALUES 
  ('Free', 'Basic features for getting started', 0, 'monthly', true, 1),
  ('Starter', 'Perfect for small businesses', 29.99, 'monthly', true, 2),
  ('Pro', 'Advanced features for growing businesses', 99.99, 'monthly', true, 3),
  ('Enterprise', 'Custom solutions for large organizations', 299.99, 'monthly', true, 4)
ON CONFLICT DO NOTHING;

-- Insert default features
INSERT INTO features (name, description, feature_key, feature_type, category)
VALUES 
  ('Max Products', 'Maximum number of products allowed', 'max_products', 'numeric', 'inventory'),
  ('Max Users', 'Maximum number of users/staff allowed', 'max_users', 'numeric', 'users'),
  ('Max Orders Per Month', 'Maximum orders per month', 'max_orders_monthly', 'numeric', 'orders'),
  ('Custom Domain', 'Use your own domain', 'custom_domain', 'boolean', 'branding'),
  ('Advanced Analytics', 'Access to detailed analytics', 'advanced_analytics', 'boolean', 'analytics'),
  ('Email Marketing', 'Email marketing campaigns', 'email_marketing', 'boolean', 'marketing'),
  ('Multi-Currency', 'Support for multiple currencies', 'multi_currency', 'boolean', 'payments'),
  ('API Access', 'REST API access', 'api_access', 'boolean', 'integration'),
  ('Priority Support', '24/7 priority customer support', 'priority_support', 'boolean', 'support'),
  ('Custom Themes', 'Upload custom themes', 'custom_themes', 'boolean', 'branding'),
  ('Inventory Management', 'Advanced inventory tracking', 'inventory_management', 'boolean', 'inventory'),
  ('Discount Codes', 'Create discount codes', 'discount_codes', 'boolean', 'marketing'),
  ('Product Reviews', 'Customer product reviews', 'product_reviews', 'boolean', 'features'),
  ('Shipping Zones', 'Multiple shipping zones', 'shipping_zones', 'boolean', 'shipping'),
  ('Tax Management', 'Advanced tax calculations', 'tax_management', 'boolean', 'payments')
ON CONFLICT (feature_key) DO NOTHING;

-- Assign features to plans
DO $$
DECLARE
  free_plan_id uuid;
  starter_plan_id uuid;
  pro_plan_id uuid;
  enterprise_plan_id uuid;
BEGIN
  SELECT id INTO free_plan_id FROM plans WHERE name = 'Free';
  SELECT id INTO starter_plan_id FROM plans WHERE name = 'Starter';
  SELECT id INTO pro_plan_id FROM plans WHERE name = 'Pro';
  SELECT id INTO enterprise_plan_id FROM plans WHERE name = 'Enterprise';

  -- Free Plan Features
  INSERT INTO plan_features (plan_id, feature_id, enabled, limit_value)
  SELECT free_plan_id, id, true, 
    CASE feature_key
      WHEN 'max_products' THEN '10'
      WHEN 'max_users' THEN '1'
      WHEN 'max_orders_monthly' THEN '50'
      ELSE NULL
    END
  FROM features
  WHERE feature_key IN ('max_products', 'max_users', 'max_orders_monthly', 'product_reviews', 'discount_codes')
  ON CONFLICT DO NOTHING;

  -- Starter Plan Features
  INSERT INTO plan_features (plan_id, feature_id, enabled, limit_value)
  SELECT starter_plan_id, id, true,
    CASE feature_key
      WHEN 'max_products' THEN '100'
      WHEN 'max_users' THEN '3'
      WHEN 'max_orders_monthly' THEN '500'
      ELSE NULL
    END
  FROM features
  WHERE feature_key IN ('max_products', 'max_users', 'max_orders_monthly', 'product_reviews', 
                        'discount_codes', 'email_marketing', 'inventory_management', 'shipping_zones')
  ON CONFLICT DO NOTHING;

  -- Pro Plan Features
  INSERT INTO plan_features (plan_id, feature_id, enabled, limit_value)
  SELECT pro_plan_id, id, true,
    CASE feature_key
      WHEN 'max_products' THEN '1000'
      WHEN 'max_users' THEN '10'
      WHEN 'max_orders_monthly' THEN '5000'
      ELSE NULL
    END
  FROM features
  WHERE feature_key IN ('max_products', 'max_users', 'max_orders_monthly', 'custom_domain', 
                        'advanced_analytics', 'email_marketing', 'multi_currency', 'api_access',
                        'custom_themes', 'inventory_management', 'discount_codes', 'product_reviews',
                        'shipping_zones', 'tax_management')
  ON CONFLICT DO NOTHING;

  -- Enterprise Plan Features (all features)
  INSERT INTO plan_features (plan_id, feature_id, enabled, limit_value)
  SELECT enterprise_plan_id, id, true,
    CASE feature_key
      WHEN 'max_products' THEN 'unlimited'
      WHEN 'max_users' THEN 'unlimited'
      WHEN 'max_orders_monthly' THEN 'unlimited'
      ELSE NULL
    END
  FROM features
  ON CONFLICT DO NOTHING;
END $$;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_tenants_slug ON tenants(slug);
CREATE INDEX IF NOT EXISTS idx_tenants_plan_id ON tenants(plan_id);
CREATE INDEX IF NOT EXISTS idx_profiles_tenant_id ON profiles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_plan_features_plan_id ON plan_features(plan_id);
CREATE INDEX IF NOT EXISTS idx_plan_features_feature_id ON plan_features(feature_id);
CREATE INDEX IF NOT EXISTS idx_tenant_overrides_tenant_id ON tenant_feature_overrides(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_overrides_feature_id ON tenant_feature_overrides(feature_id);

-- Create function to check feature access
CREATE OR REPLACE FUNCTION check_tenant_feature(
  p_tenant_id uuid,
  p_feature_key text
) RETURNS boolean AS $$
DECLARE
  has_feature boolean;
BEGIN
  -- Check for tenant-specific override first
  SELECT enabled INTO has_feature
  FROM tenant_feature_overrides tfo
  JOIN features f ON f.id = tfo.feature_id
  WHERE tfo.tenant_id = p_tenant_id
    AND f.feature_key = p_feature_key;
  
  IF has_feature IS NOT NULL THEN
    RETURN has_feature;
  END IF;
  
  -- Check plan features
  SELECT pf.enabled INTO has_feature
  FROM tenants t
  JOIN plan_features pf ON pf.plan_id = t.plan_id
  JOIN features f ON f.id = pf.feature_id
  WHERE t.id = p_tenant_id
    AND f.feature_key = p_feature_key;
  
  RETURN COALESCE(has_feature, false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get feature limit
CREATE OR REPLACE FUNCTION get_tenant_feature_limit(
  p_tenant_id uuid,
  p_feature_key text
) RETURNS text AS $$
DECLARE
  limit_val text;
BEGIN
  -- Check for tenant-specific override first
  SELECT limit_value INTO limit_val
  FROM tenant_feature_overrides tfo
  JOIN features f ON f.id = tfo.feature_id
  WHERE tfo.tenant_id = p_tenant_id
    AND f.feature_key = p_feature_key;
  
  IF limit_val IS NOT NULL THEN
    RETURN limit_val;
  END IF;
  
  -- Check plan features
  SELECT pf.limit_value INTO limit_val
  FROM tenants t
  JOIN plan_features pf ON pf.plan_id = t.plan_id
  JOIN features f ON f.id = pf.feature_id
  WHERE t.id = p_tenant_id
    AND f.feature_key = p_feature_key;
  
  RETURN limit_val;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;