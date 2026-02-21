-- =====================================================================
-- 1. COMPLAINTS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Active RLS
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

-- =====================================================================
-- 2. RLS POLICIES
-- =====================================================================

CREATE POLICY "Allow authenticated users to read complaints"
ON complaints FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to insert complaints"
ON complaints FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update complaints"
ON complaints FOR UPDATE
TO authenticated
USING (true);
