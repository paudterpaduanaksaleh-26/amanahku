-- AmanahKu v0.8 — Fitur Lanjutan (Habit, Jurnal, Pelanggaran, Rank Tier, Usulan Hadiah) & Realtime Sync
-- Jalankan setelah 001_initial_schema.sql dan 002_rls_and_rpcs.sql di Supabase SQL Editor.

-- 1. Penambahan kolom di tabel inti
ALTER TABLE public.families
  ADD COLUMN IF NOT EXISTS prayer_city_id TEXT NOT NULL DEFAULT '1614';

ALTER TABLE public.family_members
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- Perbarui constraint point_ledger.source agar mendukung 'journal' dan 'violation'
ALTER TABLE public.point_ledger
  DROP CONSTRAINT IF EXISTS point_ledger_source_check;

ALTER TABLE public.point_ledger
  ADD CONSTRAINT point_ledger_source_check
  CHECK (source IN ('task', 'planner', 'redeem', 'refund', 'adjustment', 'journal', 'violation'));

-- 2. Usulan Hadiah dari Anak (Reward Proposals)
CREATE TABLE IF NOT EXISTS public.reward_proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Hadiah',
  note TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  assigned_cost_points INTEGER,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Habit Training (To-Do Harian & Link Jadwal Sholat)
CREATE TABLE IF NOT EXISTS public.habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  time TEXT NOT NULL DEFAULT '05:00',
  stars SMALLINT NOT NULL DEFAULT 1 CHECK (stars > 0),
  linked_prayer TEXT CHECK (linked_prayer IN ('subuh', 'dzuhur', 'ashar', 'maghrib', 'isya')),
  completed_dates DATE[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Jurnal Harian Anak & Review Orangtua
CREATE TABLE IF NOT EXISTS public.daily_journals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  activities TEXT NOT NULL,
  school_learnings TEXT NOT NULL,
  school_challenges TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'reviewed')),
  parent_comment TEXT,
  reward_points INTEGER DEFAULT 0,
  reviewed_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Catatan Pelanggaran & Pengurangan XP/Poin
CREATE TABLE IF NOT EXISTS public.violations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  xp_penalty INTEGER NOT NULL DEFAULT 0 CHECK (xp_penalty >= 0),
  points_penalty INTEGER NOT NULL DEFAULT 0 CHECK (points_penalty >= 0),
  note TEXT,
  recorded_by TEXT NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Pengaturan 8 Tier Rank & Pengingat Sholat per Keluarga
CREATE TABLE IF NOT EXISTS public.family_settings (
  family_id UUID PRIMARY KEY REFERENCES public.families(id) ON DELETE CASCADE,
  rank_tiers_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  prayer_reminder_json JSONB NOT NULL DEFAULT '{"enabled":true,"minutesBefore":10,"sound":true}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Aktifkan RLS pada tabel baru
ALTER TABLE public.reward_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_journals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.violations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS reward_proposals_family ON public.reward_proposals;
CREATE POLICY reward_proposals_family ON public.reward_proposals
  FOR ALL USING (family_id = public.current_family_id())
  WITH CHECK (family_id = public.current_family_id());

DROP POLICY IF EXISTS habits_family ON public.habits;
CREATE POLICY habits_family ON public.habits
  FOR ALL USING (family_id = public.current_family_id())
  WITH CHECK (family_id = public.current_family_id());

DROP POLICY IF EXISTS daily_journals_family ON public.daily_journals;
CREATE POLICY daily_journals_family ON public.daily_journals
  FOR ALL USING (family_id = public.current_family_id())
  WITH CHECK (family_id = public.current_family_id());

DROP POLICY IF EXISTS violations_family ON public.violations;
CREATE POLICY violations_family ON public.violations
  FOR ALL USING (family_id = public.current_family_id())
  WITH CHECK (family_id = public.current_family_id());

DROP POLICY IF EXISTS family_settings_family ON public.family_settings;
CREATE POLICY family_settings_family ON public.family_settings
  FOR ALL USING (family_id = public.current_family_id())
  WITH CHECK (family_id = public.current_family_id());

-- 7. Tabel Sinkronisasi Realtime Multi-Perangkat (Ortu & Anak)
CREATE TABLE IF NOT EXISTS public.family_states (
  family_key TEXT PRIMARY KEY,
  state_json JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.family_states ENABLE ROW LEVEL SECURITY;

-- Kebijakan akses berbasis family_key (untuk pairing device keluarga via anon key / authenticated)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.family_states TO anon, authenticated;

DROP POLICY IF EXISTS family_states_rw ON public.family_states;
CREATE POLICY family_states_rw ON public.family_states
  FOR ALL TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Aktifkan Supabase Realtime pada family_states
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'family_states'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.family_states;
  END IF;
END $$;
