/*
  # Create Quick Replies Table

  1. New Tables
    - whatsapp_quick_replies
      - id (uuid, primary key)
      - tenant_id (uuid, foreign key)
      - shortcut (text) - shortcut command like hi, thanks
      - title (text) - display title
      - message (text) - the actual message content
      - category (text, nullable) - category for organization
      - usage_count (integer) - track how many times used
      - created_at (timestamptz)
      - updated_at (timestamptz)

  2. Security
    - Enable RLS on whatsapp_quick_replies table
    - Add policies for authenticated users to manage their tenants quick replies

  3. Indexes
    - Index on tenant_id for faster queries
    - Index on shortcut for quick lookup
    - Unique constraint on tenant_id + shortcut combination
*/

CREATE TABLE IF NOT EXISTS whatsapp_quick_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  shortcut text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  category text,
  usage_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT unique_tenant_shortcut UNIQUE (tenant_id, shortcut)
);

CREATE INDEX IF NOT EXISTS idx_quick_replies_tenant_id ON whatsapp_quick_replies(tenant_id);
CREATE INDEX IF NOT EXISTS idx_quick_replies_shortcut ON whatsapp_quick_replies(shortcut);

ALTER TABLE whatsapp_quick_replies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own tenant quick replies"
  ON whatsapp_quick_replies
  FOR SELECT
  TO authenticated
  USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own tenant quick replies"
  ON whatsapp_quick_replies
  FOR INSERT
  TO authenticated
  WITH CHECK (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update own tenant quick replies"
  ON whatsapp_quick_replies
  FOR UPDATE
  TO authenticated
  USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own tenant quick replies"
  ON whatsapp_quick_replies
  FOR DELETE
  TO authenticated
  USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );
