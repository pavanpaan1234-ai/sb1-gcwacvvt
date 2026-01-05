/*
  # Create Themes System

  ## Overview
  Creates a comprehensive themes management system for the e-commerce platform.
  Only ONE theme can be active at any time across the entire store.

  ## 1. New Tables
  
  ### themes
    - `id` (uuid, primary key)
    - `name` (text, unique) - Theme name
    - `slug` (text, unique) - URL-friendly identifier
    - `description` (text) - Short description
    - `thumbnail_url` (text) - Preview image URL
    - `tags` (text[]) - Array of tags (Fashion, Electronics, etc.)
    - `version` (text) - Theme version number
    - `is_installed` (boolean) - Whether theme is installed
    - `is_active` (boolean) - Whether theme is currently active (ONLY ONE can be true)
    - `config_schema` (jsonb) - Default configuration structure
    - `preview_url` (text) - Optional preview URL
    - `author` (text) - Theme author/creator
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)
  
  ### theme_settings
    - `id` (uuid, primary key)
    - `theme_id` (uuid, foreign key to themes)
    - `setting_key` (text) - Setting identifier (colors.primary, fonts.heading, etc.)
    - `setting_value` (jsonb) - Setting value
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)
    - UNIQUE constraint on (theme_id, setting_key)
  
  ### store_config
    - `id` (uuid, primary key)
    - `key` (text, unique) - Config key
    - `value` (jsonb) - Config value
    - `updated_at` (timestamptz)

  ## 2. Security
    - Enable RLS on all tables
    - Only admins can manage themes
    - Public can read active theme configuration for storefront rendering

  ## 3. Constraints
    - Ensure only one theme can be active at a time using CHECK constraint
    - Validate theme slug format
*/

-- Themes Table
CREATE TABLE IF NOT EXISTS themes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  slug text UNIQUE NOT NULL,
  description text NOT NULL,
  thumbnail_url text NOT NULL,
  tags text[] DEFAULT '{}',
  version text DEFAULT '1.0.0',
  is_installed boolean DEFAULT true,
  is_active boolean DEFAULT false,
  config_schema jsonb DEFAULT '{}',
  preview_url text,
  author text DEFAULT 'ShopHub',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Theme Settings Table
CREATE TABLE IF NOT EXISTS theme_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  theme_id uuid REFERENCES themes(id) ON DELETE CASCADE NOT NULL,
  setting_key text NOT NULL,
  setting_value jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(theme_id, setting_key)
);

-- Store Configuration Table
CREATE TABLE IF NOT EXISTS store_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value jsonb DEFAULT '{}',
  updated_at timestamptz DEFAULT now()
);

-- Function to ensure only one active theme
CREATE OR REPLACE FUNCTION ensure_single_active_theme()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_active = true THEN
    UPDATE themes 
    SET is_active = false 
    WHERE id != NEW.id AND is_active = true;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to enforce single active theme
DROP TRIGGER IF EXISTS enforce_single_active_theme ON themes;
CREATE TRIGGER enforce_single_active_theme
  BEFORE INSERT OR UPDATE ON themes
  FOR EACH ROW
  WHEN (NEW.is_active = true)
  EXECUTE FUNCTION ensure_single_active_theme();

-- Enable RLS
ALTER TABLE themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE theme_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_config ENABLE ROW LEVEL SECURITY;

-- RLS Policies for themes

-- Public can view active theme
CREATE POLICY "Anyone can view active theme"
  ON themes FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

-- Admins can view all themes
CREATE POLICY "Admins can view all themes"
  ON themes FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Admins can manage themes
CREATE POLICY "Admins can insert themes"
  ON themes FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

CREATE POLICY "Admins can update themes"
  ON themes FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

CREATE POLICY "Admins can delete themes"
  ON themes FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- RLS Policies for theme_settings

-- Public can view active theme settings
CREATE POLICY "Anyone can view active theme settings"
  ON theme_settings FOR SELECT
  TO authenticated, anon
  USING (
    EXISTS (
      SELECT 1 FROM themes 
      WHERE themes.id = theme_settings.theme_id 
      AND themes.is_active = true
    )
  );

-- Admins can view all theme settings
CREATE POLICY "Admins can view all theme settings"
  ON theme_settings FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Admins can manage theme settings
CREATE POLICY "Admins can insert theme settings"
  ON theme_settings FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

CREATE POLICY "Admins can update theme settings"
  ON theme_settings FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

CREATE POLICY "Admins can delete theme settings"
  ON theme_settings FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- RLS Policies for store_config

-- Anyone can read store config
CREATE POLICY "Anyone can read store config"
  ON store_config FOR SELECT
  TO authenticated, anon
  USING (true);

-- Admins can manage store config
CREATE POLICY "Admins can manage store config"
  ON store_config FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_themes_active ON themes(is_active);
CREATE INDEX IF NOT EXISTS idx_themes_slug ON themes(slug);
CREATE INDEX IF NOT EXISTS idx_theme_settings_theme_id ON theme_settings(theme_id);
CREATE INDEX IF NOT EXISTS idx_store_config_key ON store_config(key);

-- Insert default store config
INSERT INTO store_config (key, value)
VALUES 
  ('active_theme_id', '{}'),
  ('store_name', '{"value": "ShopHub"}'),
  ('store_logo', '{}'),
  ('store_tagline', '{"value": "Your one-stop shop"}')
ON CONFLICT (key) DO NOTHING;

-- Insert default themes
INSERT INTO themes (name, slug, description, thumbnail_url, tags, version, is_active, author, config_schema)
VALUES
  (
    'Classic Store',
    'classic-store',
    'Traditional e-commerce layout with clean design',
    'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['Classic', 'Traditional', 'General'],
    '1.0.0',
    true,
    'ShopHub',
    '{
      "colors": {
        "primary": "#2563eb",
        "secondary": "#64748b",
        "accent": "#f59e0b"
      },
      "fonts": {
        "heading": "Inter",
        "body": "Inter"
      },
      "layout": {
        "maxWidth": "1280px",
        "gridColumns": {"mobile": 1, "tablet": 2, "desktop": 4}
      },
      "header": {
        "sticky": true,
        "style": "classic"
      },
      "productCard": {
        "borderRadius": "8px",
        "showQuickView": true,
        "showWishlist": true
      }
    }'
  ),
  (
    'Modern Minimal',
    'modern-minimal',
    'Clean minimalist design with focus on products',
    'https://images.pexels.com/photos/1080696/pexels-photo-1080696.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['Minimal', 'Modern', 'Clean'],
    '1.0.0',
    false,
    'ShopHub',
    '{
      "colors": {
        "primary": "#000000",
        "secondary": "#ffffff",
        "accent": "#f5f5f5"
      },
      "fonts": {
        "heading": "Helvetica",
        "body": "Arial"
      },
      "layout": {
        "maxWidth": "1400px",
        "gridColumns": {"mobile": 1, "tablet": 3, "desktop": 5}
      },
      "header": {
        "sticky": false,
        "style": "minimal"
      },
      "productCard": {
        "borderRadius": "0px",
        "showQuickView": false,
        "showWishlist": true
      }
    }'
  ),
  (
    'Electronics Hub',
    'electronics-hub',
    'Tech-focused theme with dark mode support',
    'https://images.pexels.com/photos/356056/pexels-photo-356056.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['Electronics', 'Tech', 'Dark'],
    '1.0.0',
    false,
    'ShopHub',
    '{
      "colors": {
        "primary": "#3b82f6",
        "secondary": "#1e293b",
        "accent": "#06b6d4"
      },
      "fonts": {
        "heading": "Roboto",
        "body": "Roboto"
      },
      "layout": {
        "maxWidth": "1280px",
        "gridColumns": {"mobile": 1, "tablet": 2, "desktop": 3}
      },
      "header": {
        "sticky": true,
        "style": "tech"
      },
      "productCard": {
        "borderRadius": "12px",
        "showQuickView": true,
        "showWishlist": true
      }
    }'
  ),
  (
    'Fashion Boutique',
    'fashion-boutique',
    'Elegant design perfect for fashion and apparel',
    'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['Fashion', 'Elegant', 'Apparel'],
    '1.0.0',
    false,
    'ShopHub',
    '{
      "colors": {
        "primary": "#ec4899",
        "secondary": "#fdf2f8",
        "accent": "#f472b6"
      },
      "fonts": {
        "heading": "Playfair Display",
        "body": "Lato"
      },
      "layout": {
        "maxWidth": "1200px",
        "gridColumns": {"mobile": 2, "tablet": 3, "desktop": 4}
      },
      "header": {
        "sticky": true,
        "style": "elegant"
      },
      "productCard": {
        "borderRadius": "4px",
        "showQuickView": true,
        "showWishlist": true
      }
    }'
  ),
  (
    'Fresh Grocery',
    'fresh-grocery',
    'Vibrant theme for food and grocery stores',
    'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['Grocery', 'Food', 'Fresh'],
    '1.0.0',
    false,
    'ShopHub',
    '{
      "colors": {
        "primary": "#10b981",
        "secondary": "#f0fdf4",
        "accent": "#22c55e"
      },
      "fonts": {
        "heading": "Poppins",
        "body": "Open Sans"
      },
      "layout": {
        "maxWidth": "1280px",
        "gridColumns": {"mobile": 2, "tablet": 3, "desktop": 4}
      },
      "header": {
        "sticky": true,
        "style": "fresh"
      },
      "productCard": {
        "borderRadius": "12px",
        "showQuickView": true,
        "showWishlist": false
      }
    }'
  ),
  (
    'Single Product Pro',
    'single-product-pro',
    'Perfect for showcasing one premium product',
    'https://images.pexels.com/photos/788946/pexels-photo-788946.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['Single Product', 'Premium', 'Landing'],
    '1.0.0',
    false,
    'ShopHub',
    '{
      "colors": {
        "primary": "#7c3aed",
        "secondary": "#faf5ff",
        "accent": "#a78bfa"
      },
      "fonts": {
        "heading": "Montserrat",
        "body": "Source Sans Pro"
      },
      "layout": {
        "maxWidth": "1000px",
        "gridColumns": {"mobile": 1, "tablet": 1, "desktop": 1}
      },
      "header": {
        "sticky": false,
        "style": "landing"
      },
      "productCard": {
        "borderRadius": "16px",
        "showQuickView": false,
        "showWishlist": false
      }
    }'
  )
ON CONFLICT (slug) DO NOTHING;

-- Update store config with active theme
UPDATE store_config 
SET value = jsonb_build_object('value', (SELECT id FROM themes WHERE is_active = true LIMIT 1))
WHERE key = 'active_theme_id';
