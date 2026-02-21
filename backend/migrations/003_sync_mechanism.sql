-- Phase 3: Setup Sync Mechanism
-- Run this in Supabase SQL Editor

-- 1. Create configs table if not exists (for global app state)
CREATE TABLE IF NOT EXISTS configs (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Initialize settings_version
INSERT INTO configs (key, value)
VALUES ('settings_version', extract(epoch from now())::text)
ON CONFLICT (key) DO NOTHING;

-- 3. Add helper function to bump version
CREATE OR REPLACE FUNCTION bump_settings_version()
RETURNS VOID AS $$
BEGIN
  UPDATE configs 
  SET value = extract(epoch from now())::text,
      updated_at = now()
  WHERE key = 'settings_version';
END;
$$ LANGUAGE plpgsql;
