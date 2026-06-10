-- Add singleton settings table for configurable course preferred weekdays
CREATE TABLE IF NOT EXISTS course_preferences (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  available_days TEXT[] NOT NULL DEFAULT ARRAY['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'],
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO course_preferences (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE course_preferences ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE course_preferences TO service_role;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'course_preferences' AND policyname = 'service_role_all_course_preferences'
  ) THEN
    CREATE POLICY service_role_all_course_preferences
      ON course_preferences
      FOR ALL
      TO service_role
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;
