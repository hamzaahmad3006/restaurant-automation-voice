-- FIX: Update RLS policies to allow anon users (backend using anon key)
-- Run this in Supabase SQL Editor

-- 1. DROP old restricted policies
DROP POLICY IF EXISTS "Allow authenticated users to read restaurants" ON restaurants;
DROP POLICY IF EXISTS "Allow authenticated users to update restaurants" ON restaurants;
DROP POLICY IF EXISTS "Allow authenticated users to read menu_items" ON menu_items;
DROP POLICY IF EXISTS "Allow authenticated users to insert menu_items" ON menu_items;
DROP POLICY IF EXISTS "Allow authenticated users to update menu_items" ON menu_items;
DROP POLICY IF EXISTS "Allow authenticated users to delete menu_items" ON menu_items;
DROP POLICY IF EXISTS "Allow authenticated users to read voice_settings" ON voice_settings;
DROP POLICY IF EXISTS "Allow authenticated users to upsert voice_settings" ON voice_settings;
DROP POLICY IF EXISTS "Allow authenticated users to read ai_settings" ON ai_settings;
DROP POLICY IF EXISTS "Allow authenticated users to upsert ai_settings" ON ai_settings;
DROP POLICY IF EXISTS "Allow authenticated users to read audit log" ON settings_audit_log;
DROP POLICY IF EXISTS "Allow authenticated users to insert audit log" ON settings_audit_log;

-- 2. CREATE more permissive policies (allowing anon access for local dev/backend)
CREATE POLICY "Allow all access to restaurants" ON restaurants FOR ALL USING (true);
CREATE POLICY "Allow all access to menu_items" ON menu_items FOR ALL USING (true);
CREATE POLICY "Allow all access to voice_settings" ON voice_settings FOR ALL USING (true);
CREATE POLICY "Allow all access to ai_settings" ON ai_settings FOR ALL USING (true);
CREATE POLICY "Allow all access to audit log" ON settings_audit_log FOR ALL USING (true);

-- 3. ENSURE the default restaurant exists with the correct ID
INSERT INTO restaurants (id, name, address, contact_phone, contact_email, is_open)
VALUES (
  'e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f',
  'Foodie Hub AI',
  'Techloset, Blue Area, Faisalabad',
  '+92 333 9876543',
  'info@foodiehub.ai',
  true
)
ON CONFLICT (id) DO UPDATE 
SET name = EXCLUDED.name, 
    is_open = restaurants.is_open; -- Keep status as is if exists
