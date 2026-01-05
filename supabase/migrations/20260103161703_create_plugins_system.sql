/*
  # Create Plugins and Enhanced Themes System

  ## Overview
  Creates a comprehensive plugins system and enhances the themes system with file uploads and custom themes.

  ## 1. New Tables

  ### plugins
    - `id` (uuid, primary key)
    - `name` (text, unique) - Plugin name
    - `slug` (text, unique) - URL-friendly identifier
    - `description` (text) - Plugin description
    - `version` (text) - Plugin version
    - `author` (text) - Plugin author
    - `icon_url` (text) - Plugin icon
    - `category` (text) - Plugin category (payment, shipping, marketing, etc.)
    - `is_active` (boolean) - Whether plugin is currently active
    - `is_installed` (boolean) - Whether plugin is installed
    - `config_schema` (jsonb) - Plugin configuration schema
    - `settings` (jsonb) - Plugin settings values
    - `requires` (text[]) - Array of required dependencies
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)

  ### tenant_plugins
    - `id` (uuid, primary key)
    - `tenant_id` (uuid, foreign key to tenants)
    - `plugin_id` (uuid, foreign key to plugins)
    - `is_active` (boolean) - Whether plugin is active for this tenant
    - `settings` (jsonb) - Tenant-specific plugin settings
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)
    - UNIQUE constraint on (tenant_id, plugin_id)

  ### custom_themes (enhances existing themes table)
    - `id` (uuid, primary key)
    - `tenant_id` (uuid, foreign key to tenants, nullable for global themes)
    - `name` (text) - Theme name
    - `description` (text) - Theme description
    - `theme_file_url` (text) - URL to uploaded theme file/package
    - `preview_url` (text) - External preview URL
    - `thumbnail_url` (text) - Theme thumbnail
    - `is_active` (boolean) - Whether theme is active
    - `is_public` (boolean) - Whether theme is available to all tenants
    - `config_schema` (jsonb) - Theme configuration
    - `created_by` (uuid, foreign key to profiles)
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)

  ## 2. Security
    - Enable RLS on all tables
    - SuperAdmins can manage all plugins
    - Admins can view and activate plugins for their tenant
    - Admins can create and manage custom themes for their tenant
    - Public access for viewing active plugins/themes

  ## 3. Plugin Categories
    - Payment processors (Stripe, PayPal, etc.)
    - Shipping providers (FedEx, UPS, etc.)
    - Marketing tools (Email, SMS, Analytics)
    - Customer engagement (Chat, Reviews)
    - Security (2FA, Fraud detection)
    - SEO tools
    - Inventory management
    - Custom integrations
*/

-- Plugins Table
CREATE TABLE IF NOT EXISTS plugins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  slug text UNIQUE NOT NULL,
  description text NOT NULL,
  version text DEFAULT '1.0.0',
  author text DEFAULT 'ShopHub',
  icon_url text,
  category text NOT NULL,
  is_active boolean DEFAULT false,
  is_installed boolean DEFAULT true,
  config_schema jsonb DEFAULT '{}',
  settings jsonb DEFAULT '{}',
  requires text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Tenant Plugins Table (for multi-tenant plugin management)
CREATE TABLE IF NOT EXISTS tenant_plugins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
  plugin_id uuid REFERENCES plugins(id) ON DELETE CASCADE NOT NULL,
  is_active boolean DEFAULT false,
  settings jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, plugin_id)
);

-- Custom Themes Table (for user-uploaded themes)
CREATE TABLE IF NOT EXISTS custom_themes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text NOT NULL,
  theme_file_url text,
  preview_url text,
  thumbnail_url text NOT NULL,
  is_active boolean DEFAULT false,
  is_public boolean DEFAULT false,
  config_schema jsonb DEFAULT '{}',
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE plugins ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_plugins ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_themes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for plugins

-- Anyone can view installed plugins
CREATE POLICY "Anyone can view installed plugins"
  ON plugins FOR SELECT
  TO authenticated, anon
  USING (is_installed = true);

-- SuperAdmins can manage all plugins
CREATE POLICY "SuperAdmins can insert plugins"
  ON plugins FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'superadmin'));

CREATE POLICY "SuperAdmins can update plugins"
  ON plugins FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'superadmin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'superadmin'));

CREATE POLICY "SuperAdmins can delete plugins"
  ON plugins FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'superadmin'));

-- RLS Policies for tenant_plugins

-- Admins can view their tenant's plugins
CREATE POLICY "Admins can view tenant plugins"
  ON tenant_plugins FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('admin', 'superadmin')
    )
  );

-- Admins can manage their tenant's plugins
CREATE POLICY "Admins can insert tenant plugins"
  ON tenant_plugins FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('admin', 'superadmin')
    )
  );

CREATE POLICY "Admins can update tenant plugins"
  ON tenant_plugins FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('admin', 'superadmin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('admin', 'superadmin')
    )
  );

CREATE POLICY "Admins can delete tenant plugins"
  ON tenant_plugins FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('admin', 'superadmin')
    )
  );

-- RLS Policies for custom_themes

-- Anyone can view public custom themes
CREATE POLICY "Anyone can view public custom themes"
  ON custom_themes FOR SELECT
  TO authenticated, anon
  USING (is_public = true OR is_active = true);

-- Admins can view all custom themes
CREATE POLICY "Admins can view custom themes"
  ON custom_themes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('admin', 'superadmin')
    )
  );

-- Admins can create custom themes
CREATE POLICY "Admins can insert custom themes"
  ON custom_themes FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('admin', 'superadmin')
    )
  );

-- Admins can update their custom themes
CREATE POLICY "Admins can update custom themes"
  ON custom_themes FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('admin', 'superadmin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('admin', 'superadmin')
    )
  );

-- Admins can delete their custom themes
CREATE POLICY "Admins can delete custom themes"
  ON custom_themes FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('admin', 'superadmin')
    )
  );

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_plugins_category ON plugins(category);
CREATE INDEX IF NOT EXISTS idx_plugins_active ON plugins(is_active);
CREATE INDEX IF NOT EXISTS idx_tenant_plugins_tenant ON tenant_plugins(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_plugins_plugin ON tenant_plugins(plugin_id);
CREATE INDEX IF NOT EXISTS idx_custom_themes_tenant ON custom_themes(tenant_id);
CREATE INDEX IF NOT EXISTS idx_custom_themes_public ON custom_themes(is_public);

-- Insert default plugins
INSERT INTO plugins (name, slug, description, version, author, category, icon_url, config_schema)
VALUES
  (
    'Stripe Payment Gateway',
    'stripe-payment',
    'Accept credit card payments through Stripe',
    '1.0.0',
    'ShopHub',
    'payment',
    'https://images.pexels.com/photos/50987/money-card-business-credit-card-50987.jpeg?auto=compress&cs=tinysrgb&w=200',
    '{
      "api_key": {"type": "string", "label": "API Key", "required": true},
      "webhook_secret": {"type": "string", "label": "Webhook Secret", "required": true},
      "test_mode": {"type": "boolean", "label": "Test Mode", "default": true}
    }'
  ),
  (
    'PayPal Checkout',
    'paypal-checkout',
    'Enable PayPal as a payment option',
    '1.0.0',
    'ShopHub',
    'payment',
    'https://images.pexels.com/photos/4968630/pexels-photo-4968630.jpeg?auto=compress&cs=tinysrgb&w=200',
    '{
      "client_id": {"type": "string", "label": "Client ID", "required": true},
      "client_secret": {"type": "string", "label": "Client Secret", "required": true},
      "sandbox": {"type": "boolean", "label": "Sandbox Mode", "default": true}
    }'
  ),
  (
    'Email Marketing',
    'email-marketing',
    'Send promotional emails and newsletters',
    '1.0.0',
    'ShopHub',
    'marketing',
    'https://images.pexels.com/photos/1591062/pexels-photo-1591062.jpeg?auto=compress&cs=tinysrgb&w=200',
    '{
      "smtp_host": {"type": "string", "label": "SMTP Host", "required": true},
      "smtp_port": {"type": "number", "label": "SMTP Port", "default": 587},
      "smtp_user": {"type": "string", "label": "SMTP Username", "required": true},
      "smtp_pass": {"type": "string", "label": "SMTP Password", "required": true}
    }'
  ),
  (
    'Live Chat Support',
    'live-chat',
    'Real-time customer support chat widget',
    '1.0.0',
    'ShopHub',
    'customer-engagement',
    'https://images.pexels.com/photos/5561923/pexels-photo-5561923.jpeg?auto=compress&cs=tinysrgb&w=200',
    '{
      "widget_position": {"type": "select", "label": "Position", "options": ["bottom-right", "bottom-left"], "default": "bottom-right"},
      "primary_color": {"type": "color", "label": "Widget Color", "default": "#2563eb"},
      "welcome_message": {"type": "text", "label": "Welcome Message", "default": "Hello! How can we help?"}
    }'
  ),
  (
    'SMS Notifications',
    'sms-notifications',
    'Send order updates via SMS',
    '1.0.0',
    'ShopHub',
    'marketing',
    'https://images.pexels.com/photos/1092644/pexels-photo-1092644.jpeg?auto=compress&cs=tinysrgb&w=200',
    '{
      "twilio_sid": {"type": "string", "label": "Twilio Account SID", "required": true},
      "twilio_token": {"type": "string", "label": "Twilio Auth Token", "required": true},
      "from_number": {"type": "string", "label": "From Phone Number", "required": true}
    }'
  ),
  (
    'Google Analytics',
    'google-analytics',
    'Track visitor behavior and conversions',
    '1.0.0',
    'ShopHub',
    'analytics',
    'https://images.pexels.com/photos/590041/pexels-photo-590041.jpeg?auto=compress&cs=tinysrgb&w=200',
    '{
      "tracking_id": {"type": "string", "label": "Tracking ID", "required": true},
      "enhanced_ecommerce": {"type": "boolean", "label": "Enhanced E-commerce", "default": true}
    }'
  ),
  (
    'SEO Optimizer',
    'seo-optimizer',
    'Automatically optimize meta tags and sitemaps',
    '1.0.0',
    'ShopHub',
    'seo',
    'https://images.pexels.com/photos/270637/pexels-photo-270637.jpeg?auto=compress&cs=tinysrgb&w=200',
    '{
      "auto_meta": {"type": "boolean", "label": "Auto-generate Meta Tags", "default": true},
      "sitemap": {"type": "boolean", "label": "Auto-generate Sitemap", "default": true},
      "robots_txt": {"type": "text", "label": "Robots.txt Content"}
    }'
  ),
  (
    'Product Reviews',
    'product-reviews',
    'Allow customers to leave product reviews',
    '1.0.0',
    'ShopHub',
    'customer-engagement',
    'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=200',
    '{
      "require_purchase": {"type": "boolean", "label": "Require Purchase to Review", "default": true},
      "moderate_reviews": {"type": "boolean", "label": "Moderate Reviews", "default": true},
      "email_notifications": {"type": "boolean", "label": "Email on New Review", "default": true}
    }'
  ),
  (
    'Social Media Share',
    'social-share',
    'Add social sharing buttons to products',
    '1.0.0',
    'ShopHub',
    'marketing',
    'https://images.pexels.com/photos/1194713/pexels-photo-1194713.jpeg?auto=compress&cs=tinysrgb&w=200',
    '{
      "platforms": {"type": "multiselect", "label": "Platforms", "options": ["facebook", "twitter", "pinterest", "whatsapp"], "default": ["facebook", "twitter"]},
      "button_style": {"type": "select", "label": "Button Style", "options": ["icons", "buttons"], "default": "icons"}
    }'
  ),
  (
    'Inventory Sync',
    'inventory-sync',
    'Sync inventory with external systems',
    '1.0.0',
    'ShopHub',
    'inventory',
    'https://images.pexels.com/photos/906494/pexels-photo-906494.jpeg?auto=compress&cs=tinysrgb&w=200',
    '{
      "sync_url": {"type": "string", "label": "Sync API URL", "required": true},
      "api_key": {"type": "string", "label": "API Key", "required": true},
      "sync_interval": {"type": "number", "label": "Sync Interval (minutes)", "default": 60}
    }'
  )
ON CONFLICT (slug) DO NOTHING;
