-- Phase 2: Update Voice Settings for Cartesia and Background Music
-- Run this in Supabase SQL Editor

-- 1. Modify voice_settings table
ALTER TABLE voice_settings 
DROP COLUMN IF EXISTS elevenlabs_voice_id,
ADD COLUMN IF NOT EXISTS cartesia_voice_id TEXT NOT NULL DEFAULT 'f786b574-daa5-4673-aa0c-cbe3e8534c02',
ADD COLUMN IF NOT EXISTS background_music_url TEXT;

-- 2. Update default seed data for voice_settings
INSERT INTO voice_settings (restaurant_id, cartesia_voice_id, stability, similarity_boost)
VALUES (
  'e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f',
  'f786b574-daa5-4673-aa0c-cbe3e8534c02',
  0.50,
  0.50
)
ON CONFLICT (restaurant_id) DO UPDATE 
SET cartesia_voice_id = EXCLUDED.cartesia_voice_id,
    background_music_url = EXCLUDED.background_music_url;
