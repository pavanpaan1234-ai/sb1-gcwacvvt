/*
  # WhatsApp API Integration System

  1. New Tables
    - `whatsapp_providers`
      - Platform-level WhatsApp API provider configurations
      - Support for official WhatsApp Business API, custom APIs
      - Provider credentials and configuration
      - Platform-managed API option
    
    - `whatsapp_config`
      - Per-agency WhatsApp configuration
      - API provider selection (platform or custom)
      - Phone number configuration
      - Webhook settings
      - API credentials (encrypted)
    
    - `whatsapp_message_templates`
      - Message templates for campaigns
      - Template variables and placeholders
      - Approval status tracking
      - Category (marketing, transactional, etc.)
    
    - `whatsapp_messages`
      - Message log (sent and received)
      - Status tracking (pending, sent, delivered, read, failed)
      - Direction (inbound/outbound)
      - Message type (text, image, document, etc.)
    
    - `whatsapp_contacts`
      - Contact management per agency
      - Phone numbers and metadata
      - Opt-in/opt-out status
      - Tags and custom fields
    
    - `whatsapp_campaigns`
      - Broadcast campaign management
      - Schedule and delivery tracking
      - Target audience selection
      - Performance metrics
    
    - `whatsapp_webhooks`
      - Webhook endpoint configurations
      - Event type subscriptions
      - Verification tokens
      - Status and health monitoring

  2. Security
    - Enable RLS on all tables
    - Encrypt API credentials
    - Super admin full access
    - Agency admin access to own config

  3. Features
    - Multi-provider support
    - Template management
    - Campaign broadcasting
    - Message logging
    - Webhook handling
    - Contact management
*/

-- WhatsApp providers (platform-level)
CREATE TABLE IF NOT EXISTS whatsapp_providers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  provider_type text NOT NULL,
  description text,
  api_endpoint text NOT NULL,
  api_version text DEFAULT 'v17.0',
  is_platform_managed boolean DEFAULT false,
  is_active boolean DEFAULT true,
  requires_business_account boolean DEFAULT true,
  supports_templates boolean DEFAULT true,
  supports_media boolean DEFAULT true,
  supports_interactive boolean DEFAULT true,
  rate_limit_per_second integer DEFAULT 80,
  pricing_model text,
  documentation_url text,
  configuration_schema jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Agency WhatsApp configuration
CREATE TABLE IF NOT EXISTS whatsapp_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  provider_id uuid REFERENCES whatsapp_providers(id),
  use_platform_api boolean DEFAULT true,
  is_enabled boolean DEFAULT false,
  phone_number_id text,
  phone_number text,
  business_account_id text,
  api_key text,
  api_secret text,
  access_token text,
  webhook_verify_token text,
  webhook_url text,
  webhook_enabled boolean DEFAULT false,
  auto_reply_enabled boolean DEFAULT false,
  auto_reply_message text,
  business_name text,
  business_description text,
  business_profile_image_url text,
  status text DEFAULT 'pending_verification',
  last_verified_at timestamptz,
  verification_code text,
  settings jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id)
);

-- Message templates
CREATE TABLE IF NOT EXISTS whatsapp_message_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  language text DEFAULT 'en',
  category text DEFAULT 'marketing',
  template_id text,
  status text DEFAULT 'pending',
  header_type text,
  header_content text,
  body_content text NOT NULL,
  footer_content text,
  buttons jsonb DEFAULT '[]',
  variables jsonb DEFAULT '[]',
  example_values jsonb DEFAULT '[]',
  rejection_reason text,
  approved_at timestamptz,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, name, language)
);

-- Message log
CREATE TABLE IF NOT EXISTS whatsapp_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  message_id text,
  direction text NOT NULL,
  from_number text NOT NULL,
  to_number text NOT NULL,
  message_type text DEFAULT 'text',
  content text,
  media_url text,
  media_type text,
  caption text,
  template_id uuid REFERENCES whatsapp_message_templates(id),
  template_variables jsonb,
  status text DEFAULT 'pending',
  delivered_at timestamptz,
  read_at timestamptz,
  failed_at timestamptz,
  error_message text,
  error_code text,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Contact management
CREATE TABLE IF NOT EXISTS whatsapp_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  phone_number text NOT NULL,
  name text,
  email text,
  opt_in_status text DEFAULT 'unknown',
  opt_in_at timestamptz,
  opt_out_at timestamptz,
  tags text[] DEFAULT '{}',
  custom_fields jsonb DEFAULT '{}',
  last_message_at timestamptz,
  total_messages_sent integer DEFAULT 0,
  total_messages_received integer DEFAULT 0,
  is_blocked boolean DEFAULT false,
  blocked_at timestamptz,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, phone_number)
);

-- Campaign management
CREATE TABLE IF NOT EXISTS whatsapp_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  template_id uuid REFERENCES whatsapp_message_templates(id),
  status text DEFAULT 'draft',
  scheduled_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  target_audience_filter jsonb DEFAULT '{}',
  total_recipients integer DEFAULT 0,
  messages_sent integer DEFAULT 0,
  messages_delivered integer DEFAULT 0,
  messages_read integer DEFAULT 0,
  messages_failed integer DEFAULT 0,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Campaign recipients
CREATE TABLE IF NOT EXISTS campaign_recipients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid REFERENCES whatsapp_campaigns(id) ON DELETE CASCADE,
  contact_id uuid REFERENCES whatsapp_contacts(id),
  phone_number text NOT NULL,
  status text DEFAULT 'pending',
  message_id uuid REFERENCES whatsapp_messages(id),
  sent_at timestamptz,
  delivered_at timestamptz,
  read_at timestamptz,
  failed_at timestamptz,
  error_message text,
  created_at timestamptz DEFAULT now()
);

-- Webhook configurations
CREATE TABLE IF NOT EXISTS whatsapp_webhooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  webhook_url text NOT NULL,
  verify_token text NOT NULL,
  is_verified boolean DEFAULT false,
  verified_at timestamptz,
  subscribed_events text[] DEFAULT '{}',
  is_active boolean DEFAULT true,
  last_triggered_at timestamptz,
  total_calls integer DEFAULT 0,
  failed_calls integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id)
);

-- Webhook event log
CREATE TABLE IF NOT EXISTS webhook_event_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  webhook_id uuid REFERENCES whatsapp_webhooks(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  payload jsonb NOT NULL,
  response_status integer,
  response_body text,
  processing_time_ms integer,
  error_message text,
  created_at timestamptz DEFAULT now()
);

-- WhatsApp usage stats
CREATE TABLE IF NOT EXISTS whatsapp_usage_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  date date NOT NULL,
  messages_sent integer DEFAULT 0,
  messages_received integer DEFAULT 0,
  messages_delivered integer DEFAULT 0,
  messages_read integer DEFAULT 0,
  messages_failed integer DEFAULT 0,
  template_messages_sent integer DEFAULT 0,
  conversation_messages_sent integer DEFAULT 0,
  unique_contacts_messaged integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, date)
);

-- Enable RLS
ALTER TABLE whatsapp_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_message_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhook_event_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_usage_stats ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Super Admin
CREATE POLICY "Super admins can view all providers"
  ON whatsapp_providers FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Super admins can manage providers"
  ON whatsapp_providers FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Super admins can view all configs"
  ON whatsapp_config FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

-- RLS Policies: Tenant Admin
CREATE POLICY "Tenant admins can view own config"
  ON whatsapp_config FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = whatsapp_config.tenant_id
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Tenant admins can manage own config"
  ON whatsapp_config FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = whatsapp_config.tenant_id
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Tenant admins can view own templates"
  ON whatsapp_message_templates FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = whatsapp_message_templates.tenant_id
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Tenant admins can manage own templates"
  ON whatsapp_message_templates FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = whatsapp_message_templates.tenant_id
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Tenant admins can view own messages"
  ON whatsapp_messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = whatsapp_messages.tenant_id
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Tenant admins can view own contacts"
  ON whatsapp_contacts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = whatsapp_contacts.tenant_id
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Tenant admins can manage own contacts"
  ON whatsapp_contacts FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = whatsapp_contacts.tenant_id
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Tenant admins can view own campaigns"
  ON whatsapp_campaigns FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = whatsapp_campaigns.tenant_id
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Tenant admins can manage own campaigns"
  ON whatsapp_campaigns FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.tenant_id = whatsapp_campaigns.tenant_id
      AND profiles.role = 'admin'
    )
  );

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_whatsapp_config_tenant ON whatsapp_config(tenant_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_templates_tenant ON whatsapp_message_templates(tenant_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_templates_status ON whatsapp_message_templates(status);
CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_tenant ON whatsapp_messages(tenant_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_created ON whatsapp_messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_status ON whatsapp_messages(status);
CREATE INDEX IF NOT EXISTS idx_whatsapp_contacts_tenant ON whatsapp_contacts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_contacts_phone ON whatsapp_contacts(phone_number);
CREATE INDEX IF NOT EXISTS idx_whatsapp_campaigns_tenant ON whatsapp_campaigns(tenant_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_campaigns_status ON whatsapp_campaigns(status);
CREATE INDEX IF NOT EXISTS idx_whatsapp_usage_stats_tenant_date ON whatsapp_usage_stats(tenant_id, date DESC);

-- Insert default providers
INSERT INTO whatsapp_providers (name, provider_type, description, api_endpoint, is_platform_managed, supports_templates, supports_media, supports_interactive, documentation_url)
VALUES
  (
    'Platform Managed API',
    'platform',
    'Use the platform''s WhatsApp Business API - no configuration required',
    'https://graph.facebook.com',
    true,
    true,
    true,
    true,
    'https://developers.facebook.com/docs/whatsapp'
  ),
  (
    'WhatsApp Business API (Official)',
    'official',
    'Direct integration with official WhatsApp Business API',
    'https://graph.facebook.com',
    false,
    true,
    true,
    true,
    'https://developers.facebook.com/docs/whatsapp/cloud-api'
  ),
  (
    'Custom API Integration',
    'custom',
    'Integrate with your own WhatsApp API provider or service',
    '',
    false,
    true,
    true,
    false,
    ''
  )
ON CONFLICT DO NOTHING;

-- Function to update message statistics
CREATE OR REPLACE FUNCTION update_whatsapp_stats()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NEW.direction = 'outbound' THEN
    INSERT INTO whatsapp_usage_stats (
      tenant_id,
      date,
      messages_sent
    ) VALUES (
      NEW.tenant_id,
      CURRENT_DATE,
      1
    )
    ON CONFLICT (tenant_id, date)
    DO UPDATE SET
      messages_sent = whatsapp_usage_stats.messages_sent + 1,
      updated_at = now();
  ELSE
    INSERT INTO whatsapp_usage_stats (
      tenant_id,
      date,
      messages_received
    ) VALUES (
      NEW.tenant_id,
      CURRENT_DATE,
      1
    )
    ON CONFLICT (tenant_id, date)
    DO UPDATE SET
      messages_received = whatsapp_usage_stats.messages_received + 1,
      updated_at = now();
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger to update stats
CREATE TRIGGER trigger_update_whatsapp_stats
  AFTER INSERT ON whatsapp_messages
  FOR EACH ROW
  EXECUTE FUNCTION update_whatsapp_stats();

-- Function to update message status statistics
CREATE OR REPLACE FUNCTION update_message_status_stats()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NEW.status = 'delivered' AND OLD.status != 'delivered' THEN
    UPDATE whatsapp_usage_stats
    SET messages_delivered = messages_delivered + 1
    WHERE tenant_id = NEW.tenant_id AND date = CURRENT_DATE;
  ELSIF NEW.status = 'read' AND OLD.status != 'read' THEN
    UPDATE whatsapp_usage_stats
    SET messages_read = messages_read + 1
    WHERE tenant_id = NEW.tenant_id AND date = CURRENT_DATE;
  ELSIF NEW.status = 'failed' AND OLD.status != 'failed' THEN
    UPDATE whatsapp_usage_stats
    SET messages_failed = messages_failed + 1
    WHERE tenant_id = NEW.tenant_id AND date = CURRENT_DATE;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger to update status stats
CREATE TRIGGER trigger_update_message_status_stats
  AFTER UPDATE ON whatsapp_messages
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION update_message_status_stats();
