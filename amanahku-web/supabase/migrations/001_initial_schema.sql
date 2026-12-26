-- AmanahKu v0.7 — Skema Multi-Keluarga (Supabase PostgreSQL)
-- Jalankan di Supabase SQL Editor atau via Supabase CLI saat siap.

CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Families & Members
CREATE TABLE IF NOT EXISTS public.families (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Jakarta',
  city TEXT NOT NULL DEFAULT 'Singosari, Kab. Malang',
  pairing_code TEXT NOT NULL UNIQUE,
  baseline_until DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.family_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'guardian', 'child')),
  name TEXT NOT NULL,
  email TEXT,
  pin_hash TEXT, -- Khusus anak; tidak pernah diekspos ke client lewat RLS/view
  birth_year SMALLINT,
  avatar_color TEXT NOT NULL DEFAULT 'bg-sky-600',
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_members_family_role ON public.family_members(family_id, role, active);

CREATE TABLE IF NOT EXISTS public.member_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role = 'guardian') DEFAULT 'guardian',
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.login_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  device_id TEXT NOT NULL,
  failed_attempts SMALLINT NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (member_id, device_id)
);

-- 2. Tasks & Assignments
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  points INTEGER NOT NULL CHECK (points > 0),
  weekdays SMALLINT[] NOT NULL DEFAULT '{1,2,3,4,5,6,7}',
  requires_approval BOOLEAN NOT NULL DEFAULT true,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.task_assignments (
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  PRIMARY KEY (task_id, member_id)
);

CREATE TABLE IF NOT EXISTS public.task_instances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'pending', 'approved', 'rejected')),
  points_snapshot INTEGER NOT NULL,
  auto_approved BOOLEAN NOT NULL DEFAULT false,
  submitted_at TIMESTAMPTZ,
  rejection_reason TEXT,
  decided_by UUID REFERENCES public.family_members(id) ON DELETE SET NULL,
  decided_at TIMESTAMPTZ,
  client_uuid UUID UNIQUE,
  occurred_at_client TIMESTAMPTZ,
  UNIQUE (task_id, member_id, date)
);

CREATE INDEX IF NOT EXISTS idx_task_instances_family_date ON public.task_instances(family_id, date, status);

-- 3. Rewards, Redemptions & Append-Only Point Ledger
CREATE TABLE IF NOT EXISTS public.rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Keluarga',
  cost_points INTEGER NOT NULL CHECK (cost_points > 0),
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  reward_id UUID NOT NULL REFERENCES public.rewards(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  cost_snapshot INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'fulfilled')),
  rejection_reason TEXT,
  decided_by UUID REFERENCES public.family_members(id) ON DELETE SET NULL,
  decided_at TIMESTAMPTZ,
  fulfilled_by UUID REFERENCES public.family_members(id) ON DELETE SET NULL,
  fulfilled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.point_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('task', 'planner', 'redeem', 'refund', 'adjustment')),
  ref_id TEXT NOT NULL,
  note TEXT,
  created_by UUID REFERENCES public.family_members(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (source, ref_id)
);

CREATE INDEX IF NOT EXISTS idx_point_ledger_member ON public.point_ledger(member_id, created_at DESC);

-- 4. Planner, Templates & Agenda Results (Single Source of Truth)
CREATE TABLE IF NOT EXISTS public.planners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  UNIQUE (member_id, date)
);

CREATE TABLE IF NOT EXISTS public.planner_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'belajar',
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  target_value INTEGER,
  target_unit TEXT,
  weekdays SMALLINT[] NOT NULL DEFAULT '{1,2,3,4,5,6,7}',
  active BOOLEAN NOT NULL DEFAULT true,
  CHECK (end_time > start_time)
);

CREATE TABLE IF NOT EXISTS public.planner_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  planner_id UUID NOT NULL REFERENCES public.planners(id) ON DELETE CASCADE,
  template_id UUID REFERENCES public.planner_templates(id) ON DELETE SET NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  activity TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'belajar',
  target_value INTEGER,
  target_unit TEXT,
  CHECK (end_time > start_time),
  EXCLUDE USING gist (
    planner_id WITH =,
    int4range(
      (EXTRACT(EPOCH FROM start_time))::int,
      (EXTRACT(EPOCH FROM end_time))::int,
      '[)'
    ) WITH &&
  )
);

CREATE TABLE IF NOT EXISTS public.agenda_results (
  block_id UUID PRIMARY KEY REFERENCES public.planner_blocks(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'direncanakan' CHECK (status IN ('direncanakan', 'selesai', 'sebagian', 'dilewati')),
  actual_value INTEGER,
  note TEXT,
  filled_at TIMESTAMPTZ
);

-- 5. Screen Rules & Sessions
CREATE TABLE IF NOT EXISTS public.screen_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  day_type TEXT NOT NULL CHECK (day_type IN ('weekday', 'weekend')),
  quota_minutes INTEGER NOT NULL CHECK (quota_minutes >= 0),
  UNIQUE (member_id, day_type)
);

CREATE TABLE IF NOT EXISTS public.screen_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,
  needs_review BOOLEAN NOT NULL DEFAULT false,
  review_note TEXT,
  reviewed_by UUID REFERENCES public.family_members(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_active_screen_session
  ON public.screen_sessions(member_id)
  WHERE ended_at IS NULL;

-- 6. Agreements
CREATE TABLE IF NOT EXISTS public.agreements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  content_json JSONB NOT NULL,
  created_by UUID REFERENCES public.family_members(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (family_id, version)
);

CREATE TABLE IF NOT EXISTS public.agreement_signatures (
  agreement_id UUID NOT NULL REFERENCES public.agreements(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  signed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (agreement_id, member_id)
);

-- 7. Worship (Prayer Times, Prayer Logs, Surahs, Quran Logs)
CREATE TABLE IF NOT EXISTS public.prayer_settings (
  family_id UUID PRIMARY KEY REFERENCES public.families(id) ON DELETE CASCADE,
  city TEXT NOT NULL DEFAULT 'Singosari, Kab. Malang',
  offsets JSONB NOT NULL DEFAULT '{"subuh":0,"dzuhur":0,"ashar":0,"maghrib":0,"isya":0}'::jsonb
);

CREATE TABLE IF NOT EXISTS public.prayer_times (
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  subuh TIME NOT NULL,
  dzuhur TIME NOT NULL,
  ashar TIME NOT NULL,
  maghrib TIME NOT NULL,
  isya TIME NOT NULL,
  PRIMARY KEY (family_id, date)
);

CREATE TABLE IF NOT EXISTS public.prayer_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  prayer TEXT NOT NULL CHECK (prayer IN ('subuh', 'dzuhur', 'ashar', 'maghrib', 'isya')),
  status TEXT NOT NULL DEFAULT 'belum' CHECK (status IN ('belum', 'sudah', 'qadha', 'berhalangan')),
  congregation BOOLEAN NOT NULL DEFAULT false,
  logged_at TIMESTAMPTZ,
  updated_by UUID REFERENCES public.family_members(id) ON DELETE SET NULL,
  client_uuid UUID UNIQUE,
  occurred_at_client TIMESTAMPTZ,
  UNIQUE (member_id, date, prayer)
);

CREATE TABLE IF NOT EXISTS public.surahs (
  number SMALLINT PRIMARY KEY CHECK (number BETWEEN 1 AND 114),
  name_latin TEXT NOT NULL,
  total_ayahs SMALLINT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.quran_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('iqra', 'quran')),
  volume_or_surah SMALLINT NOT NULL,
  start_pos SMALLINT NOT NULL,
  end_pos SMALLINT NOT NULL,
  note TEXT,
  signed_by UUID REFERENCES public.family_members(id) ON DELETE SET NULL,
  signed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  member_id UUID REFERENCES public.family_members(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  meta_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Safe view agar pin_hash tidak pernah terekspos ke client
CREATE OR REPLACE VIEW public.family_members_public AS
SELECT id, family_id, role, name, email, birth_year, avatar_color, active, created_at
FROM public.family_members;
