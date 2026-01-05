/*
  # Fix Duplicate Policy Errors

  This migration safely handles policy creation by dropping existing policies
  and recreating them to ensure a clean state.

  ## Changes
  - Drop all policies from the comprehensive schema if they exist
  - Recreate them safely
*/

-- Drop and recreate customer_addresses policies
DROP POLICY IF EXISTS "Users can view own addresses" ON customer_addresses;
DROP POLICY IF EXISTS "Admins can view all addresses" ON customer_addresses;
DROP POLICY IF EXISTS "Users can insert own addresses" ON customer_addresses;
DROP POLICY IF EXISTS "Users can update own addresses" ON customer_addresses;
DROP POLICY IF EXISTS "Users can delete own addresses" ON customer_addresses;

CREATE POLICY "Users can view own addresses"
  ON customer_addresses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all addresses"
  ON customer_addresses FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Users can insert own addresses"
  ON customer_addresses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own addresses"
  ON customer_addresses FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own addresses"
  ON customer_addresses FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Drop and recreate customer_notes policies
DROP POLICY IF EXISTS "Admins can manage customer notes" ON customer_notes;

CREATE POLICY "Admins can manage customer notes"
  ON customer_notes FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate brands policies
DROP POLICY IF EXISTS "Anyone can view brands" ON brands;
DROP POLICY IF EXISTS "Admins can manage brands" ON brands;

CREATE POLICY "Anyone can view brands"
  ON brands FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Admins can manage brands"
  ON brands FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate product_attributes policies
DROP POLICY IF EXISTS "Anyone can view attributes" ON product_attributes;
DROP POLICY IF EXISTS "Admins can manage attributes" ON product_attributes;

CREATE POLICY "Anyone can view attributes"
  ON product_attributes FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Admins can manage attributes"
  ON product_attributes FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate attribute_values policies
DROP POLICY IF EXISTS "Anyone can view attribute values" ON attribute_values;
DROP POLICY IF EXISTS "Admins can manage attribute values" ON attribute_values;

CREATE POLICY "Anyone can view attribute values"
  ON attribute_values FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Admins can manage attribute values"
  ON attribute_values FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate product_variations policies
DROP POLICY IF EXISTS "Anyone can view variations" ON product_variations;
DROP POLICY IF EXISTS "Admins can manage variations" ON product_variations;

CREATE POLICY "Anyone can view variations"
  ON product_variations FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Admins can manage variations"
  ON product_variations FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate variation_attributes policies
DROP POLICY IF EXISTS "Anyone can view variation attributes" ON variation_attributes;
DROP POLICY IF EXISTS "Admins can manage variation attributes" ON variation_attributes;

CREATE POLICY "Anyone can view variation attributes"
  ON variation_attributes FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Admins can manage variation attributes"
  ON variation_attributes FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate reviews policies
DROP POLICY IF EXISTS "Anyone can view approved reviews" ON reviews;
DROP POLICY IF EXISTS "Admins can view all reviews" ON reviews;
DROP POLICY IF EXISTS "Users can create reviews" ON reviews;
DROP POLICY IF EXISTS "Admins can manage reviews" ON reviews;
DROP POLICY IF EXISTS "Admins can delete reviews" ON reviews;

CREATE POLICY "Anyone can view approved reviews"
  ON reviews FOR SELECT
  TO authenticated, anon
  USING (status = 'approved');

CREATE POLICY "Admins can view all reviews"
  ON reviews FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Users can create reviews"
  ON reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage reviews"
  ON reviews FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Admins can delete reviews"
  ON reviews FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate coupons policies
DROP POLICY IF EXISTS "Anyone can view active coupons" ON coupons;
DROP POLICY IF EXISTS "Admins can manage coupons" ON coupons;

CREATE POLICY "Anyone can view active coupons"
  ON coupons FOR SELECT
  TO authenticated, anon
  USING (is_active = true AND valid_from <= now() AND (valid_until IS NULL OR valid_until >= now()));

CREATE POLICY "Admins can manage coupons"
  ON coupons FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate coupon_usage policies
DROP POLICY IF EXISTS "Users can view own coupon usage" ON coupon_usage;
DROP POLICY IF EXISTS "Admins can view all coupon usage" ON coupon_usage;
DROP POLICY IF EXISTS "System can insert coupon usage" ON coupon_usage;

CREATE POLICY "Users can view own coupon usage"
  ON coupon_usage FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all coupon usage"
  ON coupon_usage FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "System can insert coupon usage"
  ON coupon_usage FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Drop and recreate flash_sales policies
DROP POLICY IF EXISTS "Anyone can view active flash sales" ON flash_sales;
DROP POLICY IF EXISTS "Admins can manage flash sales" ON flash_sales;

CREATE POLICY "Anyone can view active flash sales"
  ON flash_sales FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

CREATE POLICY "Admins can manage flash sales"
  ON flash_sales FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate flash_sale_products policies
DROP POLICY IF EXISTS "Anyone can view flash sale products" ON flash_sale_products;
DROP POLICY IF EXISTS "Admins can manage flash sale products" ON flash_sale_products;

CREATE POLICY "Anyone can view flash sale products"
  ON flash_sale_products FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Admins can manage flash sale products"
  ON flash_sale_products FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate shipping_zones policies
DROP POLICY IF EXISTS "Anyone can view active shipping zones" ON shipping_zones;
DROP POLICY IF EXISTS "Admins can manage shipping zones" ON shipping_zones;

CREATE POLICY "Anyone can view active shipping zones"
  ON shipping_zones FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

CREATE POLICY "Admins can manage shipping zones"
  ON shipping_zones FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate shipping_rates policies
DROP POLICY IF EXISTS "Anyone can view active shipping rates" ON shipping_rates;
DROP POLICY IF EXISTS "Admins can manage shipping rates" ON shipping_rates;

CREATE POLICY "Anyone can view active shipping rates"
  ON shipping_rates FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

CREATE POLICY "Admins can manage shipping rates"
  ON shipping_rates FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate tax_settings policies
DROP POLICY IF EXISTS "Anyone can view active tax settings" ON tax_settings;
DROP POLICY IF EXISTS "Admins can manage tax settings" ON tax_settings;

CREATE POLICY "Anyone can view active tax settings"
  ON tax_settings FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

CREATE POLICY "Admins can manage tax settings"
  ON tax_settings FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate invoices policies
DROP POLICY IF EXISTS "Users can view own invoices" ON invoices;
DROP POLICY IF EXISTS "Admins can view all invoices" ON invoices;
DROP POLICY IF EXISTS "Admins can manage invoices" ON invoices;

CREATE POLICY "Users can view own invoices"
  ON invoices FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = invoices.order_id AND orders.user_id = auth.uid()));

CREATE POLICY "Admins can view all invoices"
  ON invoices FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Admins can manage invoices"
  ON invoices FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate pages policies
DROP POLICY IF EXISTS "Anyone can view published pages" ON pages;
DROP POLICY IF EXISTS "Admins can manage pages" ON pages;

CREATE POLICY "Anyone can view published pages"
  ON pages FOR SELECT
  TO authenticated, anon
  USING (is_published = true);

CREATE POLICY "Admins can manage pages"
  ON pages FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate banners policies
DROP POLICY IF EXISTS "Anyone can view active banners" ON banners;
DROP POLICY IF EXISTS "Admins can manage banners" ON banners;

CREATE POLICY "Anyone can view active banners"
  ON banners FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

CREATE POLICY "Admins can manage banners"
  ON banners FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate contact_messages policies
DROP POLICY IF EXISTS "Anyone can create contact messages" ON contact_messages;
DROP POLICY IF EXISTS "Admins can view all messages" ON contact_messages;
DROP POLICY IF EXISTS "Admins can update messages" ON contact_messages;

CREATE POLICY "Anyone can create contact messages"
  ON contact_messages FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

CREATE POLICY "Admins can view all messages"
  ON contact_messages FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Admins can update messages"
  ON contact_messages FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate user_roles policies
DROP POLICY IF EXISTS "Admins can manage user roles" ON user_roles;

CREATE POLICY "Admins can manage user roles"
  ON user_roles FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate activity_logs policies
DROP POLICY IF EXISTS "Admins can view activity logs" ON activity_logs;

CREATE POLICY "Admins can view activity logs"
  ON activity_logs FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Drop and recreate store_settings policies
DROP POLICY IF EXISTS "Anyone can view store settings" ON store_settings;
DROP POLICY IF EXISTS "Admins can manage store settings" ON store_settings;

CREATE POLICY "Anyone can view store settings"
  ON store_settings FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Admins can manage store settings"
  ON store_settings FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
