/*
  # Agency Management System - Comprehensive Multi-Tenant Control

  1. New Tables
    - `agency_profiles`
      - Extended agency information beyond basic tenant data
      - Owner details, company info, registration status
      - Trial and subscription tracking
      - Agency-specific settings
    
    - `agency_plans`
      - Subscription plan definitions
      - Feature limits (stores, users, domains, storage)
      - Feature toggles (white-label, ecommerce, themes, plugins)
      - Pricing and billing configuration
    
    - `agency_plan_features`
      - Individual feature definitions for plans
      - Feature limits and access control
      - Custom feature overrides per agency
    
    - `agency_subscriptions`
      - Active subscriptions per agency
      - Plan assignment and billing cycle
      - Trial tracking and expiry
      - Payment status and history
    
    - `agency_staff`
      - Staff members within each agency
      - Role-based access control
      - Login history and session tracking
      - Staff status (active, suspended, disabled)
    
    - `agency_stores`
      - Mapping of stores to agencies
      - Store ownership tracking
      - Transfer history
      - Store status and usage metrics
    
    - `audit_logs`
      - Complete action history
      - Admin impersonation tracking
      - Sensitive operation logging
      - IP and user tracking
    
    - `agency_billing`
      - Invoice tracking
      - Payment history
      - Failed payments
      - Credit wallet
    
    - `agency_support_tickets`
      - Support ticket management
      - Status and priority tracking
      - Assignment and SLA tracking

  2. Security
    - Enable RLS on all tables
    - Super admin full access
    - Agency admin limited to own agency
    - Staff role-based access

  3. Features
    - Complete agency lifecycle management
    - Plan-based feature control
    - Comprehensive audit logging
    - Multi-level user management
*/

-- Agency profiles (extended agency information)
CREATE TABLE IF NOT EXISTS agency_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  owner_name text NOT NULL,
  owner_email text NOT NULL,
  owner_phone text,
  company_name text,
  company_tax_id text,
  company_address text,
  registration_status text DEFAULT 'pending',
  approval_date timestamptz,
  approved_by uuid REFERENCES profiles(id),
  trial_start_date timestamptz,
  trial_end_date timestamptz,
  is_trial boolean DEFAULT false,
  status text DEFAULT 'pending',
  suspension_reason text,
  suspended_at timestamptz,
  suspended_by uuid REFERENCES profiles(id),
  deleted_at timestamptz,
  internal_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id)
);

-- Agency plans
CREATE TABLE IF NOT EXISTS agency_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  price_monthly numeric DEFAULT 0,
  price_yearly numeric DEFAULT 0,
  max_stores integer DEFAULT 1,
  max_staff_users integer DEFAULT 1,
  max_domains integer DEFAULT 0,
  max_storage_gb integer DEFAULT 5,
  enable_whitelabel boolean DEFAULT false,
  enable_custom_domain boolean DEFAULT false,
  enable_subdomain_stores boolean DEFAULT false,
  enable_ecommerce boolean DEFAULT true,
  enable_themes boolean DEFAULT false,
  enable_plugins boolean DEFAULT false,
  enable_ai_builder boolean DEFAULT false,
  enable_whatsapp_api boolean DEFAULT false,
  enable_advanced_analytics boolean DEFAULT false,
  enable_api_access boolean DEFAULT false,
  trial_days integer DEFAULT 0,
  is_active boolean DEFAULT true,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Agency plan feature overrides (per-agency custom limits)
CREATE TABLE IF NOT EXISTS agency_plan_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  max_stores integer,
  max_staff_users integer,
  max_domains integer,
  max_storage_gb integer,
  enable_whitelabel boolean,
  enable_custom_domain boolean,
  enable_subdomain_stores boolean,
  enable_ecommerce boolean,
  enable_themes boolean,
  enable_plugins boolean,
  enable_ai_builder boolean,
  enable_whatsapp_api boolean,
  enable_advanced_analytics boolean,
  enable_api_access boolean,
  override_reason text,
  applied_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id)
);

-- Agency subscriptions
CREATE TABLE IF NOT EXISTS agency_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  plan_id uuid REFERENCES agency_plans(id),
  billing_cycle text DEFAULT 'monthly',
  status text DEFAULT 'active',
  current_period_start timestamptz DEFAULT now(),
  current_period_end timestamptz,
  cancel_at timestamptz,
  canceled_at timestamptz,
  trial_start timestamptz,
  trial_end timestamptz,
  is_trial boolean DEFAULT false,
  auto_renew boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Agency staff members
CREATE TABLE IF NOT EXISTS agency_staff (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  role text DEFAULT 'staff',
  permissions jsonb DEFAULT '[]',
  status text DEFAULT 'active',
  last_login timestamptz,
  login_count integer DEFAULT 0,
  disabled_at timestamptz,
  disabled_by uuid REFERENCES profiles(id),
  disable_reason text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, user_id)
);

-- Agency stores tracking
CREATE TABLE IF NOT EXISTS agency_stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  store_name text NOT NULL,
  store_slug text NOT NULL,
  status text DEFAULT 'active',
  storage_used_mb numeric DEFAULT 0,
  total_orders integer DEFAULT 0,
  total_products integer DEFAULT 0,
  last_activity timestamptz,
  suspended_at timestamptz,
  suspension_reason text,
  previous_owner_tenant_id uuid,
  transferred_at timestamptz,
  transferred_by uuid REFERENCES profiles(id),
  transfer_reason text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, store_slug)
);

-- Audit logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  action_type text NOT NULL,
  action_category text NOT NULL,
  description text NOT NULL,
  performed_by uuid REFERENCES profiles(id),
  performed_by_email text,
  target_resource_type text,
  target_resource_id uuid,
  ip_address text,
  user_agent text,
  metadata jsonb DEFAULT '{}',
  severity text DEFAULT 'info',
  created_at timestamptz DEFAULT now()
);

-- Agency billing
CREATE TABLE IF NOT EXISTS agency_billing (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  invoice_number text UNIQUE NOT NULL,
  amount numeric NOT NULL,
  currency text DEFAULT 'USD',
  status text DEFAULT 'pending',
  due_date timestamptz NOT NULL,
  paid_at timestamptz,
  payment_method text,
  transaction_id text,
  invoice_url text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Agency credit wallet
CREATE TABLE IF NOT EXISTS agency_wallet (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  balance numeric DEFAULT 0,
  currency text DEFAULT 'USD',
  last_transaction_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id)
);

-- Wallet transactions
CREATE TABLE IF NOT EXISTS wallet_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id uuid REFERENCES agency_wallet(id) ON DELETE CASCADE,
  transaction_type text NOT NULL,
  amount numeric NOT NULL,
  balance_after numeric NOT NULL,
  description text,
  reference_id text,
  performed_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

-- Agency support tickets
CREATE TABLE IF NOT EXISTS agency_support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  ticket_number text UNIQUE NOT NULL,
  subject text NOT NULL,
  description text NOT NULL,
  status text DEFAULT 'open',
  priority text DEFAULT 'medium',
  category text,
  assigned_to uuid REFERENCES profiles(id),
  created_by uuid REFERENCES profiles(id),
  resolved_at timestamptz,
  resolved_by uuid REFERENCES profiles(id),
  sla_deadline timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Ticket messages
CREATE TABLE IF NOT EXISTS ticket_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid REFERENCES agency_support_tickets(id) ON DELETE CASCADE,
  message text NOT NULL,
  is_internal boolean DEFAULT false,
  created_by uuid REFERENCES profiles(id),
  attachments jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE agency_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE agency_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE agency_plan_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE agency_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE agency_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE agency_stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE agency_billing ENABLE ROW LEVEL SECURITY;
ALTER TABLE agency_wallet ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE agency_support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Super Admin Full Access
CREATE POLICY "Super admins can view all agency profiles"
  ON agency_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Super admins can manage all agency profiles"
  ON agency_profiles FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Super admins can view all plans"
  ON agency_plans FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Super admins can manage all plans"
  ON agency_plans FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Super admins can view all subscriptions"
  ON agency_subscriptions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Super admins can manage subscriptions"
  ON agency_subscriptions FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Super admins can view all audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Super admins can view all billing"
  ON agency_billing FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Super admins can manage billing"
  ON agency_billing FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

-- RLS Policies: Tenant Admin Access to Own Data
CREATE POLICY "Tenant admins can view own profile"
  ON agency_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = agency_profiles.tenant_id
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Tenant admins can view own subscription"
  ON agency_subscriptions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = agency_subscriptions.tenant_id
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Tenant admins can view own stores"
  ON agency_stores FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = agency_stores.tenant_id
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Tenant admins can view own billing"
  ON agency_billing FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = agency_billing.tenant_id
      AND profiles.role = 'admin'
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_agency_profiles_tenant ON agency_profiles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_agency_profiles_status ON agency_profiles(status);
CREATE INDEX IF NOT EXISTS idx_agency_subscriptions_tenant ON agency_subscriptions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_agency_subscriptions_plan ON agency_subscriptions(plan_id);
CREATE INDEX IF NOT EXISTS idx_agency_staff_tenant ON agency_staff(tenant_id);
CREATE INDEX IF NOT EXISTS idx_agency_staff_user ON agency_staff(user_id);
CREATE INDEX IF NOT EXISTS idx_agency_stores_tenant ON agency_stores(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant ON audit_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action_type ON audit_logs(action_type);
CREATE INDEX IF NOT EXISTS idx_agency_billing_tenant ON agency_billing(tenant_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_tenant ON agency_support_tickets(tenant_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON agency_support_tickets(status);

-- Insert default plans
INSERT INTO agency_plans (name, slug, description, price_monthly, price_yearly, max_stores, max_staff_users, max_domains, max_storage_gb, enable_whitelabel, enable_custom_domain, enable_subdomain_stores, trial_days, sort_order)
VALUES
  ('Free', 'free', 'Perfect for getting started', 0, 0, 1, 1, 0, 1, false, false, false, 0, 1),
  ('Starter', 'starter', 'For small agencies', 29, 290, 5, 3, 1, 10, true, true, true, 14, 2),
  ('Professional', 'professional', 'For growing agencies', 99, 990, 25, 10, 5, 50, true, true, true, 14, 3),
  ('Enterprise', 'enterprise', 'For large agencies', 299, 2990, 100, 50, 20, 500, true, true, true, 30, 4)
ON CONFLICT (slug) DO NOTHING;

-- Function to log audit actions
CREATE OR REPLACE FUNCTION log_audit_action(
  p_tenant_id uuid,
  p_action_type text,
  p_action_category text,
  p_description text,
  p_target_resource_type text DEFAULT NULL,
  p_target_resource_id uuid DEFAULT NULL,
  p_metadata jsonb DEFAULT '{}'
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_log_id uuid;
  v_user_email text;
BEGIN
  SELECT email INTO v_user_email FROM profiles WHERE id = auth.uid();
  
  INSERT INTO audit_logs (
    tenant_id,
    action_type,
    action_category,
    description,
    performed_by,
    performed_by_email,
    target_resource_type,
    target_resource_id,
    metadata
  ) VALUES (
    p_tenant_id,
    p_action_type,
    p_action_category,
    p_description,
    auth.uid(),
    v_user_email,
    p_target_resource_type,
    p_target_resource_id,
    p_metadata
  ) RETURNING id INTO v_log_id;
  
  RETURN v_log_id;
END;
$$;
