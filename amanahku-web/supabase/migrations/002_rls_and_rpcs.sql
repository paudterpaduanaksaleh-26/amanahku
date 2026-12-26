-- AmanahKu v0.7 — Row Level Security (RLS) & Transactional RPC Helpers

-- Helper baca klaim JWT / auth.uid()
CREATE OR REPLACE FUNCTION public.current_family_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    NULLIF(current_setting('request.jwt.claims', true)::jsonb ->> 'family_id', '')::uuid,
    (SELECT family_id FROM public.family_members WHERE auth_user_id = auth.uid() AND active = true LIMIT 1)
  );
$$;

CREATE OR REPLACE FUNCTION public.current_member_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    NULLIF(current_setting('request.jwt.claims', true)::jsonb ->> 'member_id', '')::uuid,
    (SELECT id FROM public.family_members WHERE auth_user_id = auth.uid() AND active = true LIMIT 1)
  );
$$;

CREATE OR REPLACE FUNCTION public.current_member_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    NULLIF(current_setting('request.jwt.claims', true)::jsonb ->> 'member_role', ''),
    (SELECT role FROM public.family_members WHERE auth_user_id = auth.uid() AND active = true LIMIT 1)
  );
$$;

CREATE OR REPLACE FUNCTION public.is_parent()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT public.current_member_role() IN ('owner', 'guardian');
$$;

-- Aktifkan RLS di semua tabel keluarga
ALTER TABLE public.families ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.login_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.point_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.planners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.planner_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.planner_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agenda_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.screen_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.screen_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agreements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agreement_signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prayer_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prayer_times ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prayer_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quran_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Isolasi baca dasar per family_id (idempotent)
DROP POLICY IF EXISTS families_select ON public.families;
CREATE POLICY families_select ON public.families
  FOR SELECT USING (id = public.current_family_id());

DROP POLICY IF EXISTS families_update_owner ON public.families;
CREATE POLICY families_update_owner ON public.families
  FOR UPDATE USING (id = public.current_family_id() AND public.current_member_role() = 'owner');

DROP POLICY IF EXISTS members_select_family ON public.family_members;
CREATE POLICY members_select_family ON public.family_members
  FOR SELECT USING (family_id = public.current_family_id());

DROP POLICY IF EXISTS members_manage_owner ON public.family_members;
CREATE POLICY members_manage_owner ON public.family_members
  FOR ALL USING (family_id = public.current_family_id() AND public.current_member_role() = 'owner')
  WITH CHECK (family_id = public.current_family_id() AND public.current_member_role() = 'owner');

-- Tasks & Instances
DROP POLICY IF EXISTS tasks_select_family ON public.tasks;
CREATE POLICY tasks_select_family ON public.tasks
  FOR SELECT USING (family_id = public.current_family_id());

DROP POLICY IF EXISTS tasks_write_parent ON public.tasks;
CREATE POLICY tasks_write_parent ON public.tasks
  FOR ALL USING (family_id = public.current_family_id() AND public.is_parent())
  WITH CHECK (family_id = public.current_family_id() AND public.is_parent());

DROP POLICY IF EXISTS task_instances_select ON public.task_instances;
CREATE POLICY task_instances_select ON public.task_instances
  FOR SELECT USING (
    family_id = public.current_family_id()
    AND (public.is_parent() OR member_id = public.current_member_id())
  );

-- Rewards & Redemptions
DROP POLICY IF EXISTS rewards_select_family ON public.rewards;
CREATE POLICY rewards_select_family ON public.rewards
  FOR SELECT USING (family_id = public.current_family_id());

DROP POLICY IF EXISTS rewards_write_parent ON public.rewards;
CREATE POLICY rewards_write_parent ON public.rewards
  FOR ALL USING (family_id = public.current_family_id() AND public.is_parent())
  WITH CHECK (family_id = public.current_family_id() AND public.is_parent());

DROP POLICY IF EXISTS redemptions_select ON public.redemptions;
CREATE POLICY redemptions_select ON public.redemptions
  FOR SELECT USING (
    family_id = public.current_family_id()
    AND (public.is_parent() OR member_id = public.current_member_id())
  );

-- Point Ledger (Append-only: hanya baca dari client; mutasi lewat RPC/Edge Function)
DROP POLICY IF EXISTS point_ledger_select ON public.point_ledger;
CREATE POLICY point_ledger_select ON public.point_ledger
  FOR SELECT USING (
    family_id = public.current_family_id()
    AND (public.is_parent() OR member_id = public.current_member_id())
  );

-- Prayer Times & Logs
DROP POLICY IF EXISTS prayer_times_select ON public.prayer_times;
CREATE POLICY prayer_times_select ON public.prayer_times
  FOR SELECT USING (family_id = public.current_family_id());

DROP POLICY IF EXISTS prayer_logs_select ON public.prayer_logs;
CREATE POLICY prayer_logs_select ON public.prayer_logs
  FOR SELECT USING (
    family_id = public.current_family_id()
    AND (public.is_parent() OR member_id = public.current_member_id())
  );

-- Quran Logs
DROP POLICY IF EXISTS quran_logs_select ON public.quran_logs;
CREATE POLICY quran_logs_select ON public.quran_logs
  FOR SELECT USING (
    family_id = public.current_family_id()
    AND (public.is_parent() OR member_id = public.current_member_id())
  );

-- Audit Logs (hanya parent)
DROP POLICY IF EXISTS audit_logs_select_parent ON public.audit_logs;
CREATE POLICY audit_logs_select_parent ON public.audit_logs
  FOR SELECT USING (family_id = public.current_family_id() AND public.is_parent());

-- RPC transaksional: penukaran hadiah dengan row lock anak agar saldo tidak negatif
CREATE OR REPLACE FUNCTION public.redeem_reward(p_reward_id UUID, p_member_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_reward public.rewards%ROWTYPE;
  v_balance INTEGER;
  v_redemption_id UUID;
BEGIN
  -- Kunci baris member anak
  PERFORM 1 FROM public.family_members WHERE id = p_member_id AND active = true FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profil anak tidak ditemukan';
  END IF;

  SELECT * INTO v_reward FROM public.rewards WHERE id = p_reward_id AND active = true;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Hadiah tidak aktif atau tidak ditemukan';
  END IF;

  SELECT COALESCE(SUM(amount), 0) INTO v_balance
  FROM public.point_ledger
  WHERE member_id = p_member_id;

  IF v_balance < v_reward.cost_points THEN
    RAISE EXCEPTION 'Saldo poin tidak cukup';
  END IF;

  INSERT INTO public.redemptions (family_id, reward_id, member_id, cost_snapshot, status)
  VALUES (v_reward.family_id, v_reward.id, p_member_id, v_reward.cost_points, 'pending')
  RETURNING id INTO v_redemption_id;

  INSERT INTO public.point_ledger (family_id, member_id, amount, source, ref_id, note, created_by)
  VALUES (
    v_reward.family_id,
    p_member_id,
    -v_reward.cost_points,
    'redeem',
    v_redemption_id::text,
    'Tukar hadiah: ' || v_reward.title,
    p_member_id
  );

  RETURN v_redemption_id;
END;
$$;
