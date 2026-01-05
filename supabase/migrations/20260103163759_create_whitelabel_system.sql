/*
  # White-Label System - Complete Multi-Domain Architecture

  1. New Tables
    - `whitelabel_config`
      - Global white-label settings per tenant
      - Enable/disable white-label features
      - Platform branding visibility controls
      - Tenant-level white-label configuration
    
    - `agency_domains`
      - Primary agency domain configuration
      - App subdomain (app.agencydomain.com)
      - Wildcard domain support
      - DNS verification status
      - SSL certificate status
      - Domain verification timestamps
    
    - `store_subdomains`
      - Individual store subdomain mappings
      - Maps tenant stores to subdomains
      - Automatic subdomain creation
      - Status tracking (active, pending, suspended)
    
    - `ssl_certificates`
      - SSL certificate tracking per domain
      - Certificate issue/expiry dates
      - Auto-renewal status
      - Certificate provider info
    
    - `branding_config`
      - Agency branding settings
      - Logo URLs (light/dark mode)
      - Brand colors and styling
      - Custom text and support info
      - Email branding
    
    - `email_config`
      - White-label email settings
      - SMTP configuration
      - From addresses
      - Email templates branding

  2. Security
    - Enable RLS on all tables
    - Policies for tenant isolation
    - Super admin full access
    - Agency admin limited access

  3. Features
    - Domain verification workflow
    - SSL automation tracking
    - Multi-domain routing support
    - Complete branding replacement
*/

-- White-label configuration (global settings)
CREATE TABLE IF NOT EXISTS whitelabel_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  is_enabled boolean DEFAULT false,
  enable_agency_domain boolean DEFAULT false,
  enable_subdomain_stores boolean DEFAULT false,
  enable_wildcard_domains boolean DEFAULT false,
  hide_platform_branding boolean DEFAULT false,
  enable_branded_emails boolean DEFAULT false,
  enable_custom_login boolean DEFAULT false,
  plan_tier text DEFAULT 'basic',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id)
);

-- Agency domains configuration
CREATE TABLE IF NOT EXISTS agency_domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  primary_domain text NOT NULL,
  app_subdomain text NOT NULL,
  wildcard_enabled boolean DEFAULT true,
  dns_status text DEFAULT 'pending',
  dns_verified_at timestamptz,
  dns_last_checked timestamptz,
  ssl_status text DEFAULT 'pending',
  ssl_issued_at timestamptz,
  ssl_expires_at timestamptz,
  ssl_provider text DEFAULT 'letsencrypt',
  ssl_auto_renew boolean DEFAULT true,
  is_active boolean DEFAULT false,
  status text DEFAULT 'pending',
  error_message text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id),
  UNIQUE(primary_domain),
  UNIQUE(app_subdomain)
);

-- Store subdomain mappings
CREATE TABLE IF NOT EXISTS store_subdomains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  store_name text NOT NULL,
  subdomain text NOT NULL,
  full_domain text NOT NULL,
  is_active boolean DEFAULT true,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(full_domain)
);

-- SSL certificates tracking
CREATE TABLE IF NOT EXISTS ssl_certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id uuid REFERENCES agency_domains(id) ON DELETE CASCADE,
  domain_name text NOT NULL,
  certificate_type text DEFAULT 'wildcard',
  status text DEFAULT 'pending',
  issued_at timestamptz,
  expires_at timestamptz,
  issuer text DEFAULT 'Let''s Encrypt',
  auto_renew boolean DEFAULT true,
  last_renewal_attempt timestamptz,
  renewal_status text DEFAULT 'success',
  error_message text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Branding configuration
CREATE TABLE IF NOT EXISTS branding_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  logo_light_url text,
  logo_dark_url text,
  favicon_url text,
  primary_color text DEFAULT '#2563eb',
  secondary_color text DEFAULT '#64748b',
  accent_color text DEFAULT '#f59e0b',
  platform_name text NOT NULL,
  support_email text NOT NULL,
  support_phone text,
  footer_text text,
  copyright_text text,
  meta_description text,
  meta_keywords text[],
  custom_css text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id)
);

-- Email configuration
CREATE TABLE IF NOT EXISTS email_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  use_custom_smtp boolean DEFAULT false,
  smtp_host text,
  smtp_port integer,
  smtp_username text,
  smtp_password text,
  smtp_secure boolean DEFAULT true,
  from_email text NOT NULL,
  from_name text NOT NULL,
  reply_to_email text,
  email_signature text,
  enable_email_branding boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id)
);

-- DNS verification logs
CREATE TABLE IF NOT EXISTS dns_verification_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id uuid REFERENCES agency_domains(id) ON DELETE CASCADE,
  check_type text NOT NULL,
  hostname text NOT NULL,
  expected_value text NOT NULL,
  actual_value text,
  status text NOT NULL,
  checked_at timestamptz DEFAULT now(),
  error_message text
);

-- Enable RLS
ALTER TABLE whitelabel_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE agency_domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_subdomains ENABLE ROW LEVEL SECURITY;
ALTER TABLE ssl_certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE branding_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE dns_verification_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for whitelabel_config
CREATE POLICY "Super admins can view all whitelabel configs"
  ON whitelabel_config FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Super admins can manage all whitelabel configs"
  ON whitelabel_config FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Tenant admins can view own whitelabel config"
  ON whitelabel_config FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = whitelabel_config.tenant_id
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for agency_domains
CREATE POLICY "Super admins can view all agency domains"
  ON agency_domains FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Super admins can manage all agency domains"
  ON agency_domains FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Tenant admins can view own agency domains"
  ON agency_domains FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = agency_domains.tenant_id
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Tenant admins can update own agency domains"
  ON agency_domains FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = agency_domains.tenant_id
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = agency_domains.tenant_id
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for store_subdomains
CREATE POLICY "Super admins can view all store subdomains"
  ON store_subdomains FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Tenant admins can view own store subdomains"
  ON store_subdomains FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = store_subdomains.tenant_id
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for ssl_certificates
CREATE POLICY "Super admins can view all SSL certificates"
  ON ssl_certificates FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Tenant admins can view own SSL certificates"
  ON ssl_certificates FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      JOIN agency_domains ON agency_domains.tenant_id = profiles.tenant_id
      WHERE profiles.id = auth.uid()
      AND agency_domains.id = ssl_certificates.domain_id
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for branding_config
CREATE POLICY "Super admins can view all branding configs"
  ON branding_config FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Tenant admins can view own branding config"
  ON branding_config FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = branding_config.tenant_id
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Tenant admins can manage own branding config"
  ON branding_config FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = branding_config.tenant_id
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for email_config
CREATE POLICY "Super admins can view all email configs"
  ON email_config FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Tenant admins can view own email config"
  ON email_config FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = email_config.tenant_id
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Tenant admins can manage own email config"
  ON email_config FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = email_config.tenant_id
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for dns_verification_logs
CREATE POLICY "Super admins can view all DNS logs"
  ON dns_verification_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Tenant admins can view own DNS logs"
  ON dns_verification_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      JOIN agency_domains ON agency_domains.tenant_id = profiles.tenant_id
      WHERE profiles.id = auth.uid()
      AND agency_domains.id = dns_verification_logs.domain_id
      AND profiles.role = 'admin'
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_whitelabel_config_tenant ON whitelabel_config(tenant_id);
CREATE INDEX IF NOT EXISTS idx_agency_domains_tenant ON agency_domains(tenant_id);
CREATE INDEX IF NOT EXISTS idx_agency_domains_domain ON agency_domains(primary_domain);
CREATE INDEX IF NOT EXISTS idx_store_subdomains_tenant ON store_subdomains(tenant_id);
CREATE INDEX IF NOT EXISTS idx_store_subdomains_domain ON store_subdomains(full_domain);
CREATE INDEX IF NOT EXISTS idx_ssl_certificates_domain ON ssl_certificates(domain_id);
CREATE INDEX IF NOT EXISTS idx_branding_config_tenant ON branding_config(tenant_id);
CREATE INDEX IF NOT EXISTS idx_email_config_tenant ON email_config(tenant_id);
CREATE INDEX IF NOT EXISTS idx_dns_logs_domain ON dns_verification_logs(domain_id);
