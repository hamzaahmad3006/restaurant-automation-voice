-- Settings Module Database Schema Migration
-- Run this SQL in Supabase SQL Editor

-- =====================================================================
-- 1. RESTAURANTS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS restaurants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  is_open BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER restaurants_updated_at
BEFORE UPDATE ON restaurants
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- =====================================================================
-- 2. MENU ITEMS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  currency TEXT NOT NULL DEFAULT 'PKR',
  category TEXT NOT NULL,
  description TEXT,
  is_available BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_menu_items_restaurant_category 
ON menu_items(restaurant_id, category);

CREATE INDEX IF NOT EXISTS idx_menu_items_restaurant_available 
ON menu_items(restaurant_id, is_available);

CREATE TRIGGER menu_items_updated_at
BEFORE UPDATE ON menu_items
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- =====================================================================
-- 3. VOICE SETTINGS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS voice_settings (
  restaurant_id UUID PRIMARY KEY REFERENCES restaurants(id) ON DELETE CASCADE,
  elevenlabs_voice_id TEXT NOT NULL DEFAULT '21m00Tcm4TlvDq8ikWAM',
  stability NUMERIC(3,2) NOT NULL DEFAULT 0.50 CHECK (stability BETWEEN 0 AND 1),
  similarity_boost NUMERIC(3,2) NOT NULL DEFAULT 0.50 CHECK (similarity_boost BETWEEN 0 AND 1),
  updated_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID
);

CREATE TRIGGER voice_settings_updated_at
BEFORE UPDATE ON voice_settings
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- =====================================================================
-- 4. AI SETTINGS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS ai_settings (
  restaurant_id UUID PRIMARY KEY REFERENCES restaurants(id) ON DELETE CASCADE,
  model_key TEXT NOT NULL DEFAULT 'llama-3.1-70b-versatile',
  temperature NUMERIC(3,2) NOT NULL DEFAULT 0.20 CHECK (temperature BETWEEN 0 AND 1),
  updated_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID
);

CREATE TRIGGER ai_settings_updated_at
BEFORE UPDATE ON ai_settings
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- =====================================================================
-- 5. SETTINGS AUDIT LOG TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS settings_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL,
  actor_user_id UUID NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  action TEXT NOT NULL,
  before JSONB,
  after JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_log_restaurant 
ON settings_audit_log(restaurant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_log_entity 
ON settings_audit_log(entity_type, entity_id);

-- =====================================================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================================

-- Enable RLS on all tables
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings_audit_log ENABLE ROW LEVEL SECURITY;

-- For now, allow authenticated users full access
-- TODO: Refine policies based on restaurant_users table when multi-tenant is needed

CREATE POLICY "Allow authenticated users to read restaurants"
ON restaurants FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to update restaurants"
ON restaurants FOR UPDATE
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to read menu_items"
ON menu_items FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to insert menu_items"
ON menu_items FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update menu_items"
ON menu_items FOR UPDATE
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to delete menu_items"
ON menu_items FOR DELETE
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to read voice_settings"
ON voice_settings FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to upsert voice_settings"
ON voice_settings FOR ALL
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to read ai_settings"
ON ai_settings FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to upsert ai_settings"
ON ai_settings FOR ALL
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to read audit log"
ON settings_audit_log FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to insert audit log"
ON settings_audit_log FOR INSERT
TO authenticated
WITH CHECK (true);

-- =====================================================================
-- 7. SEED DATA
-- =====================================================================

-- Insert default restaurant (if not exists)
INSERT INTO restaurants (id, name, address, contact_phone, contact_email, is_open)
VALUES (
  'e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f',
  'Foodie Hub AI',
  'Techloset, Blue Area, Faisalabad',
  '+92 333 9876543',
  'info@foodiehub.ai',
  true
)
ON CONFLICT (id) DO NOTHING;

-- Insert default voice settings
INSERT INTO voice_settings (restaurant_id, elevenlabs_voice_id, stability, similarity_boost)
VALUES (
  'e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f',
  '21m00Tcm4TlvDq8ikWAM',
  0.50,
  0.50
)
ON CONFLICT (restaurant_id) DO NOTHING;

-- Insert default AI settings
INSERT INTO ai_settings (restaurant_id, model_key, temperature)
VALUES (
  'e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f',
  'llama-3.1-70b-versatile',
  0.20
)
ON CONFLICT (restaurant_id) DO NOTHING;

-- Seed menu items from existing hardcoded menu
-- Burgers
INSERT INTO menu_items (restaurant_id, name, price_cents, currency, category, description, is_available)
VALUES
  ('e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f', 'Beef Burger', 50000, 'PKR', 'Burgers', 'Juicy beef patty with fresh vegetables', true),
  ('e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f', 'Chicken Burger', 40000, 'PKR', 'Burgers', 'Grilled chicken with special sauce', true),
  ('e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f', 'Zinger Burger', 45000, 'PKR', 'Burgers', 'Crispy fried chicken burger', true)
ON CONFLICT DO NOTHING;

-- Pizza
INSERT INTO menu_items (restaurant_id, name, price_cents, currency, category, description, is_available)
VALUES
  ('e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f', 'Cheese Pizza', 70000, 'PKR', 'Pizza', 'Classic cheese pizza', true),
  ('e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f', 'Fajita Pizza', 90000, 'PKR', 'Pizza', 'Loaded with fajita chicken', true),
  ('e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f', 'Pepperoni Pizza', 85000, 'PKR', 'Pizza', 'Classic pepperoni pizza', true)
ON CONFLICT DO NOTHING;

-- Biryani
INSERT INTO menu_items (restaurant_id, name, price_cents, currency, category, description, is_available)
VALUES
  ('e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f', 'Chicken Biryani', 35000, 'PKR', 'Biryani', 'Aromatic chicken biryani', true),
  ('e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f', 'Beef Biryani', 40000, 'PKR', 'Biryani', 'Special beef biryani', true),
  ('e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f', 'Mutton Biryani', 50000, 'PKR', 'Biryani', 'Premium mutton biryani', true)
ON CONFLICT DO NOTHING;

-- Pasta
INSERT INTO menu_items (restaurant_id, name, price_cents, currency, category, description, is_available)
VALUES
  ('e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f', 'White Sauce Pasta', 30000, 'PKR', 'Pasta', 'Creamy white sauce pasta', true),
  ('e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f', 'Red Sauce Pasta', 30000, 'PKR', 'Pasta', 'Tangy red sauce pasta', true)
ON CONFLICT DO NOTHING;

-- Sandwiches
INSERT INTO menu_items (restaurant_id, name, price_cents, currency, category, description, is_available)
VALUES
  ('e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f', 'Club Sandwich', 25000, 'PKR', 'Sandwiches', 'Classic club sandwich', true),
  ('e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f', 'Grilled Sandwich', 20000, 'PKR', 'Sandwiches', 'Grilled cheese sandwich', true)
ON CONFLICT DO NOTHING;

-- Drinks
INSERT INTO menu_items (restaurant_id, name, price_cents, currency, category, description, is_available)
VALUES
  ('e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f', 'Fresh Juice', 15000, 'PKR', 'Drinks', 'Fresh fruit juice', true),
  ('e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f', 'Soft Drink', 10000, 'PKR', 'Drinks', 'Cold soft drink', true)
ON CONFLICT DO NOTHING;

-- =====================================================================
-- MIGRATION COMPLETE
-- =====================================================================
