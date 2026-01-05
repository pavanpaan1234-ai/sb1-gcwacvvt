/*
  # Fix Security and Performance Issues

  ## 1. Add Missing Indexes for Foreign Keys
    - Add indexes for all unindexed foreign key columns to improve query performance
    - Covers: attribute_values, coupon_usage, customer_notes, flash_sale_products, 
      orders, products, shipping_rates, variation_attributes

  ## 2. Optimize RLS Policies for Performance
    - Replace auth.uid() with (select auth.uid()) to prevent re-evaluation per row
    - Update all affected policies across all tables
    - Significantly improves query performance at scale

  ## 3. Fix Function Security
    - Update decrement_stock function with immutable search_path
    - Prevents search_path manipulation attacks

  ## Notes
    - Unused indexes are kept as they'll be used as the application scales
    - Multiple permissive policies are intentional (OR logic for access control)
    - Auth connection strategy and password protection require dashboard configuration
*/

-- =====================================================================
-- SECTION 1: Add Missing Indexes for Foreign Keys
-- =====================================================================

-- Indexes for attribute_values
CREATE INDEX IF NOT EXISTS idx_attribute_values_attribute_id 
  ON attribute_values(attribute_id);

-- Indexes for coupon_usage
CREATE INDEX IF NOT EXISTS idx_coupon_usage_coupon_id 
  ON coupon_usage(coupon_id);

CREATE INDEX IF NOT EXISTS idx_coupon_usage_order_id 
  ON coupon_usage(order_id);

-- Indexes for customer_notes
CREATE INDEX IF NOT EXISTS idx_customer_notes_user_id 
  ON customer_notes(user_id);

CREATE INDEX IF NOT EXISTS idx_customer_notes_created_by 
  ON customer_notes(created_by);

-- Indexes for flash_sale_products
CREATE INDEX IF NOT EXISTS idx_flash_sale_products_flash_sale_id 
  ON flash_sale_products(flash_sale_id);

CREATE INDEX IF NOT EXISTS idx_flash_sale_products_product_id 
  ON flash_sale_products(product_id);

-- Indexes for orders
CREATE INDEX IF NOT EXISTS idx_orders_coupon_id 
  ON orders(coupon_id);

-- Indexes for products
CREATE INDEX IF NOT EXISTS idx_products_brand_id 
  ON products(brand_id);

-- Indexes for shipping_rates
CREATE INDEX IF NOT EXISTS idx_shipping_rates_zone_id 
  ON shipping_rates(zone_id);

-- Indexes for variation_attributes
CREATE INDEX IF NOT EXISTS idx_variation_attributes_variation_id 
  ON variation_attributes(variation_id);

CREATE INDEX IF NOT EXISTS idx_variation_attributes_attribute_value_id 
  ON variation_attributes(attribute_value_id);

-- =====================================================================
-- SECTION 2: Fix Function Security (Search Path)
-- =====================================================================

CREATE OR REPLACE FUNCTION decrement_stock(product_id uuid, quantity integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE products
  SET stock = GREATEST(0, stock - quantity)
  WHERE id = product_id;
END;
$$;

-- =====================================================================
-- SECTION 3: Optimize RLS Policies - Replace auth.uid()
-- =====================================================================

-- Profiles table policies
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

-- Categories table policies
DROP POLICY IF EXISTS "Admins can insert categories" ON categories;
DROP POLICY IF EXISTS "Admins can update categories" ON categories;
DROP POLICY IF EXISTS "Admins can delete categories" ON categories;

CREATE POLICY "Admins can insert categories"
  ON categories FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

CREATE POLICY "Admins can update categories"
  ON categories FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

CREATE POLICY "Admins can delete categories"
  ON categories FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Products table policies
DROP POLICY IF EXISTS "Admins can insert products" ON products;
DROP POLICY IF EXISTS "Admins can update products" ON products;
DROP POLICY IF EXISTS "Admins can delete products" ON products;

CREATE POLICY "Admins can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

CREATE POLICY "Admins can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

CREATE POLICY "Admins can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Orders table policies
DROP POLICY IF EXISTS "Users can read their own orders" ON orders;
DROP POLICY IF EXISTS "Admins can update orders" ON orders;

CREATE POLICY "Users can read their own orders"
  ON orders FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Admins can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Order items table policies
DROP POLICY IF EXISTS "Users can read their own order items" ON order_items;

CREATE POLICY "Users can read their own order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = (select auth.uid())));

-- Customer addresses table policies
DROP POLICY IF EXISTS "Users can view own addresses" ON customer_addresses;
DROP POLICY IF EXISTS "Admins can view all addresses" ON customer_addresses;
DROP POLICY IF EXISTS "Users can insert own addresses" ON customer_addresses;
DROP POLICY IF EXISTS "Users can update own addresses" ON customer_addresses;
DROP POLICY IF EXISTS "Users can delete own addresses" ON customer_addresses;

CREATE POLICY "Users can view own addresses"
  ON customer_addresses FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Admins can view all addresses"
  ON customer_addresses FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

CREATE POLICY "Users can insert own addresses"
  ON customer_addresses FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own addresses"
  ON customer_addresses FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own addresses"
  ON customer_addresses FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Customer notes table policies
DROP POLICY IF EXISTS "Admins can manage customer notes" ON customer_notes;

CREATE POLICY "Admins can manage customer notes"
  ON customer_notes FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Brands table policies
DROP POLICY IF EXISTS "Admins can manage brands" ON brands;

CREATE POLICY "Admins can manage brands"
  ON brands FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Product attributes table policies
DROP POLICY IF EXISTS "Admins can manage attributes" ON product_attributes;

CREATE POLICY "Admins can manage attributes"
  ON product_attributes FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Attribute values table policies
DROP POLICY IF EXISTS "Admins can manage attribute values" ON attribute_values;

CREATE POLICY "Admins can manage attribute values"
  ON attribute_values FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Product variations table policies
DROP POLICY IF EXISTS "Admins can manage variations" ON product_variations;

CREATE POLICY "Admins can manage variations"
  ON product_variations FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Variation attributes table policies
DROP POLICY IF EXISTS "Admins can manage variation attributes" ON variation_attributes;

CREATE POLICY "Admins can manage variation attributes"
  ON variation_attributes FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Reviews table policies
DROP POLICY IF EXISTS "Admins can view all reviews" ON reviews;
DROP POLICY IF EXISTS "Users can create reviews" ON reviews;
DROP POLICY IF EXISTS "Admins can manage reviews" ON reviews;
DROP POLICY IF EXISTS "Admins can delete reviews" ON reviews;

CREATE POLICY "Admins can view all reviews"
  ON reviews FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

CREATE POLICY "Users can create reviews"
  ON reviews FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Admins can manage reviews"
  ON reviews FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

CREATE POLICY "Admins can delete reviews"
  ON reviews FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Coupons table policies
DROP POLICY IF EXISTS "Admins can manage coupons" ON coupons;

CREATE POLICY "Admins can manage coupons"
  ON coupons FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Coupon usage table policies
DROP POLICY IF EXISTS "Users can view own coupon usage" ON coupon_usage;
DROP POLICY IF EXISTS "Admins can view all coupon usage" ON coupon_usage;

CREATE POLICY "Users can view own coupon usage"
  ON coupon_usage FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Admins can view all coupon usage"
  ON coupon_usage FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Flash sales table policies
DROP POLICY IF EXISTS "Admins can manage flash sales" ON flash_sales;

CREATE POLICY "Admins can manage flash sales"
  ON flash_sales FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Flash sale products table policies
DROP POLICY IF EXISTS "Admins can manage flash sale products" ON flash_sale_products;

CREATE POLICY "Admins can manage flash sale products"
  ON flash_sale_products FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Shipping zones table policies
DROP POLICY IF EXISTS "Admins can manage shipping zones" ON shipping_zones;

CREATE POLICY "Admins can manage shipping zones"
  ON shipping_zones FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Shipping rates table policies
DROP POLICY IF EXISTS "Admins can manage shipping rates" ON shipping_rates;

CREATE POLICY "Admins can manage shipping rates"
  ON shipping_rates FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Tax settings table policies
DROP POLICY IF EXISTS "Admins can manage tax settings" ON tax_settings;

CREATE POLICY "Admins can manage tax settings"
  ON tax_settings FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Invoices table policies
DROP POLICY IF EXISTS "Users can view own invoices" ON invoices;
DROP POLICY IF EXISTS "Admins can view all invoices" ON invoices;
DROP POLICY IF EXISTS "Admins can manage invoices" ON invoices;

CREATE POLICY "Users can view own invoices"
  ON invoices FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = invoices.order_id AND orders.user_id = (select auth.uid())));

CREATE POLICY "Admins can view all invoices"
  ON invoices FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

CREATE POLICY "Admins can manage invoices"
  ON invoices FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Pages table policies
DROP POLICY IF EXISTS "Admins can manage pages" ON pages;

CREATE POLICY "Admins can manage pages"
  ON pages FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Banners table policies
DROP POLICY IF EXISTS "Admins can manage banners" ON banners;

CREATE POLICY "Admins can manage banners"
  ON banners FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Contact messages table policies
DROP POLICY IF EXISTS "Admins can view all messages" ON contact_messages;
DROP POLICY IF EXISTS "Admins can update messages" ON contact_messages;

CREATE POLICY "Admins can view all messages"
  ON contact_messages FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

CREATE POLICY "Admins can update messages"
  ON contact_messages FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- User roles table policies
DROP POLICY IF EXISTS "Admins can manage user roles" ON user_roles;

CREATE POLICY "Admins can manage user roles"
  ON user_roles FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Activity logs table policies
DROP POLICY IF EXISTS "Admins can view activity logs" ON activity_logs;

CREATE POLICY "Admins can view activity logs"
  ON activity_logs FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Store settings table policies
DROP POLICY IF EXISTS "Admins can manage store settings" ON store_settings;

CREATE POLICY "Admins can manage store settings"
  ON store_settings FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'));
