import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { calculateChildRank, DEFAULT_RANK_TIER_CONFIGS, type RankTierConfig } from '@/lib/domain/rank';
import { fetchPrayerTimesByDate } from '@/lib/prayer/api';
import { isSupabaseEnvReady } from '@/lib/supabase/client';
import {
  extractSharedState,
  fetchCloudFamilyState,
  getActiveFamilyKey,
  mergeSharedState,
  pushCloudFamilyState,
  stableStringify,
  subscribeCloudFamilyState,
} from '@/lib/supabase/sync';
import { todayIsoDate } from '@/lib/utils';
import { createInitialMockState } from './mockData';
import type {
  AgendaStatus,
  AppState,
  AvatarConfig,
  ChildSummary,
  Member,
  PlannerBlock,
  PrayerName,
  PrayerReminderSettings,
  PrayerStatus,
  Role,
  TaskInstance,
  TaskStatus,
} from './types';

const STORAGE_KEY = 'amanahku_v07_mock_state';

function loadState(): AppState {
  const fallback = createInitialMockState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      return {
        ...fallback,
        ...parsed,
        family: {
          ...fallback.family,
          ...(parsed.family ?? {}),
          prayerCityId: parsed.family?.prayerCityId ?? fallback.family.prayerCityId,
        },
        rewardProposals: parsed.rewardProposals ?? fallback.rewardProposals,
        violations: parsed.violations ?? fallback.violations,
        habits: parsed.habits ?? fallback.habits,
        journals: parsed.journals ?? fallback.journals,
        prayerReminder: parsed.prayerReminder ?? fallback.prayerReminder,
        rankTiers: parsed.rankTiers ?? fallback.rankTiers,
        screenQuotaMinutes: parsed.screenQuotaMinutes ?? 60,
        screenTimeRequests: parsed.screenTimeRequests ?? [],
        parentMemos: parsed.parentMemos ?? fallback.parentMemos,
      };
    }
  } catch {
    // Abaikan error parse localStorage
  }
  return fallback;
}

export interface DataContextValue {
  state: AppState;
  currentUser: Member | null;
  children: Member[];
  childSummaries: ChildSummary[];
  dataMode: 'mock' | 'supabase';
  cloudStatus: 'idle' | 'syncing' | 'synced' | 'error';
  familyKey: string;
  setFamilyKey: (key: string) => void;
  loginParent: (email: string, password: string) => boolean;
  loginChild: (memberId: string, pin: string) => boolean;
  logout: () => void;
  resetMockData: () => void;
  resetSimulationZero: () => void;
  decideTask: (instanceId: string, decision: 'approved' | 'rejected', reason?: string) => void;
  submitTask: (instanceId: string) => void;
  createTask: (title: string, points: number, requiresApproval: boolean, memberIds: string[]) => void;
  updateTask: (taskId: string, updates: { title: string; points: number; requiresApproval: boolean; memberIds: string[] }) => void;
  deleteTask: (taskId: string) => void;
  updateTaskInstance: (instanceId: string, updates: { status: TaskStatus; points: number }) => void;
  deleteTaskInstance: (instanceId: string) => void;
  revertTaskToTodo: (instanceId: string) => void;
  submitManualChildTask: (memberId: string, title: string, points: number) => void;
  decideRedemption: (redemptionId: string, decision: 'approved' | 'rejected') => void;
  fulfillRedemption: (redemptionId: string) => void;
  redeemReward: (rewardId: string, memberId: string) => void;
  createReward: (title: string, costPoints: number, category: string) => void;
  updateReward: (
    rewardId: string,
    updates: { title: string; costPoints: number; category: string; active: boolean },
  ) => void;
  deleteReward: (rewardId: string) => void;
  proposeReward: (memberId: string, title: string, category: string, note?: string) => void;
  decideRewardProposal: (proposalId: string, decision: 'approved' | 'rejected', costPoints?: number, reason?: string) => void;
  reviewScreenSession: (sessionId: string, action: 'accept' | 'delete') => void;
  startScreenTimer: (memberId: string) => void;
  stopScreenTimer: (memberId: string) => void;
  updateScreenQuota: (minutes: number) => void;
  requestExtraScreenTime: (memberId: string, minutes: number, reason: string) => void;
  decideScreenTimeRequest: (requestId: string, decision: 'approved' | 'rejected') => void;
  penalizeScreenCheat: (memberId: string, reason: string) => void;
  setPrayerStatus: (memberId: string, prayer: PrayerName, status: PrayerStatus, congregation?: boolean) => void;
  signQuranLog: (quranId: string) => void;
  addPlannerBlock: (block: Omit<PlannerBlock, 'id' | 'status' | 'actualValue'>) => boolean;
  updateAgendaResult: (blockId: string, status: AgendaStatus, actualValue?: number) => void;
  deletePlannerBlock: (blockId: string) => void;
  commentPlannerBlock: (blockId: string, comment: string) => void;
  signAgreement: (memberId: string) => void;
  updateAgreementRules: (rules: string[]) => void;
  adjustPoints: (memberId: string, amount: number, note: string) => void;
  updateMember: (
    memberId: string,
    updates: {
      name: string;
      email?: string;
      password?: string;
      pin?: string;
      avatarUrl?: string | null;
      avatarConfig?: AvatarConfig;
    },
  ) => void;
  addParentMemo: (memberId: string, message: string) => void;
  deleteParentMemo: (memoId: string) => void;
  updateFamilyName: (name: string) => void;
  addMember: (role: Role, name: string, secret: string) => void;
  deleteMember: (memberId: string) => void;
  updatePrayerReminder: (settings: PrayerReminderSettings) => void;
  syncPrayerTimes: (cityId?: string, cityName?: string, silent?: boolean) => Promise<void>;
  addQuranLog: (memberId: string, mode: 'iqra' | 'quran', volumeOrSurah: string, startPos: number, endPos: number) => void;
  toggleHabit: (habitId: string, date: string) => void;
  addHabit: (memberId: string, title: string, time: string, stars: number, linkedPrayer?: PrayerName) => void;
  updateHabit: (habitId: string, updates: { title: string; time: string; stars: number; linkedPrayer?: PrayerName }) => void;
  deleteHabit: (habitId: string) => void;
  submitJournal: (memberId: string, date: string, activities: string, schoolLearnings: string, schoolChallenges: string) => void;
  reviewJournal: (journalId: string, parentComment: string, rewardPoints: number) => void;
  updateRankTiers: (tiers: RankTierConfig[]) => void;
  resetRankTiers: () => void;
  recordViolation: (memberId: string, title: string, xpPenalty: number, pointsPenalty: number, note?: string) => void;
  deleteViolation: (violationId: string) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children: slot }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState);
  const dataMode = (import.meta.env.VITE_DATA_MODE === 'supabase' && isSupabaseEnvReady ? 'supabase' : 'mock') as
    | 'mock'
    | 'supabase';
  const [familyKey, setFamilyKeyState] = useState<string>(() => getActiveFamilyKey(state.family.pairingCode));
  const [cloudStatus, setCloudStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const cloudHydratedRef = useRef(false);
  const lastSyncedJsonRef = useRef('');

  const setFamilyKey = (nextKey: string) => {
    const clean = nextKey.trim().toUpperCase();
    if (!clean) return;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('amanahku_family_key', clean);
    }
    cloudHydratedRef.current = false;
    setFamilyKeyState(clean);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Abaikan quota error
    }
  }, [state]);

  // Sinkronisasi awal + Realtime listener saat VITE_DATA_MODE=supabase aktif
  useEffect(() => {
    if (dataMode !== 'supabase') {
      setCloudStatus('idle');
      return;
    }

    let active = true;
    cloudHydratedRef.current = false;
    setCloudStatus('syncing');

    void fetchCloudFamilyState(familyKey)
      .then(async (remote) => {
        if (!active) return;
        if (remote) {
          lastSyncedJsonRef.current = stableStringify(remote);
          setState((prev) => mergeSharedState(prev, remote));
        } else {
          lastSyncedJsonRef.current = stableStringify(extractSharedState(state));
          await pushCloudFamilyState(familyKey, state);
        }
        if (!active) return;
        cloudHydratedRef.current = true;
        setCloudStatus('synced');
      })
      .catch((err) => {
        if (!active) return;
        console.error('Supabase initial sync error:', err);
        cloudHydratedRef.current = true;
        setCloudStatus('error');
        toast.error('Gagal sinkron ke Supabase, menggunakan cache lokal sementara.');
      });

    const unsubscribe = subscribeCloudFamilyState(familyKey, (remoteShared) => {
      if (!active) return;
      const remoteJson = stableStringify(remoteShared);
      if (remoteJson === lastSyncedJsonRef.current) return;
      lastSyncedJsonRef.current = remoteJson;
      setState((prev) => mergeSharedState(prev, remoteShared));
      setCloudStatus('synced');
    });

    return () => {
      active = false;
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataMode, familyKey]);

  // Push perubahan state keluarga ke Supabase (debounce 400ms, tanpa kedipan badge saat save cepat)
  useEffect(() => {
    if (dataMode !== 'supabase' || !cloudHydratedRef.current) return;
    const sharedJson = stableStringify(extractSharedState(state));
    if (sharedJson === lastSyncedJsonRef.current) return;

    let indicatorTimer: number | undefined;
    const timer = window.setTimeout(() => {
      lastSyncedJsonRef.current = sharedJson;
      indicatorTimer = window.setTimeout(() => {
        setCloudStatus('syncing');
      }, 450);
      void pushCloudFamilyState(familyKey, state)
        .then(() => {
          if (indicatorTimer !== undefined) window.clearTimeout(indicatorTimer);
          setCloudStatus('synced');
        })
        .catch((err) => {
          if (indicatorTimer !== undefined) window.clearTimeout(indicatorTimer);
          console.error('Supabase push error:', err);
          setCloudStatus('error');
        });
    }, 400);

    return () => {
      window.clearTimeout(timer);
      if (indicatorTimer !== undefined) window.clearTimeout(indicatorTimer);
    };
  }, [state, dataMode, familyKey]);

  // Auto-generate task harian setiap hari baru dari master task aktif
  useEffect(() => {
    const syncDailyTasks = () => {
      const today = todayIsoDate();
      const jsDay = new Date().getDay();
      const isoWeekday = jsDay === 0 ? 7 : jsDay;

      setState((s) => {
        const activeChildIds = new Set(s.members.filter((m) => m.role === 'child' && m.active).map((m) => m.id));
        const existingKeys = new Set(
          s.taskInstances.filter((ti) => ti.date === today).map((ti) => `${ti.taskId}::${ti.memberId}`),
        );
        const generated: TaskInstance[] = [];

        for (const task of s.tasks) {
          if (!task.active) continue;
          if (task.weekdays?.length && !task.weekdays.includes(isoWeekday)) continue;
          for (const memberId of task.memberIds) {
            if (!activeChildIds.has(memberId)) continue;
            const key = `${task.id}::${memberId}`;
            if (existingKeys.has(key)) continue;
            const member = s.members.find((m) => m.id === memberId);
            if (!member) continue;
            existingKeys.add(key);
            generated.push({
              id: `ti-${today}-${task.id}-${memberId}`,
              taskId: task.id,
              taskTitle: task.title,
              memberId,
              memberName: member.name,
              date: today,
              status: 'todo',
              points: task.points,
              autoApproved: !task.requiresApproval,
            });
          }
        }

        if (generated.length === 0) return s;
        return {
          ...s,
          taskInstances: [...generated, ...s.taskInstances],
        };
      });
    };

    syncDailyTasks();
    const timer = window.setInterval(syncDailyTasks, 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-update jadwal sholat dari API Kemenag (myQuran v2) saat tanggal berubah / belum disinkronkan
  useEffect(() => {
    const today = todayIsoDate();
    if (state.prayerTimes.date === today && state.prayerLastSyncedAt) return;
    let active = true;
    void fetchPrayerTimesByDate(state.family.prayerCityId || '1614', today)
      .then((times) => {
        if (!active) return;
        setState((s) => ({
          ...s,
          prayerTimes: times,
          prayerLastSyncedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        }));
      })
      .catch(() => {
        // Tetap gunakan jadwal tersimpan bila offline
      });
    return () => {
      active = false;
    };
  }, [state.family.prayerCityId, state.prayerTimes.date, state.prayerLastSyncedAt]);

  const currentUser = useMemo(
    () => state.members.find((m) => m.id === state.currentUserId) ?? null,
    [state.members, state.currentUserId],
  );

  const childMembers = useMemo(
    () => state.members.filter((m) => m.role === 'child' && m.active),
    [state.members],
  );

  const childSummaries = useMemo<ChildSummary[]>(() => {
    const today = todayIsoDate();
    return childMembers.map((member) => {
      const balance = state.ledger
        .filter((l) => l.memberId === member.id)
        .reduce((acc, cur) => acc + cur.amount, 0);

      const prayerMap: Record<PrayerName, PrayerStatus> = {
        subuh: 'belum',
        dzuhur: 'belum',
        ashar: 'belum',
        maghrib: 'belum',
        isya: 'belum',
      };
      for (const pl of state.prayerLogs) {
        if (pl.memberId === member.id && pl.date === today) {
          prayerMap[pl.prayer] = pl.status;
        }
      }
      const prayerDoneToday = Object.values(prayerMap).filter((s) => s !== 'belum').length;

      const myAllTasks = state.taskInstances.filter((ti) => ti.memberId === member.id);
      const myTodayTasks = myAllTasks.filter((ti) => ti.date === today);
      const tasksDoneToday = myTodayTasks.filter((ti) => ti.status === 'approved').length;

      const screenUsedMinutes = state.screenSessions
        .filter((s) => s.memberId === member.id && s.date === today)
        .reduce((acc, cur) => acc + cur.minutes, 0);

      const extraApprovedMinutes = (state.screenTimeRequests ?? [])
        .filter((r) => r.memberId === member.id && r.date === today && r.status === 'approved')
        .reduce((acc, cur) => acc + cur.requestedMinutes, 0);
      const screenQuotaMinutes = (state.screenQuotaMinutes ?? 60) + extraApprovedMinutes;

      const lastQ = state.quranLogs.find((q) => q.memberId === member.id);

      // Hitung streak sholat nyata berdasarkan jumlah hari unik dengan >= 1 sholat tercatat
      const prayerDates = new Set(
        state.prayerLogs
          .filter((p) => p.memberId === member.id && p.status !== 'belum')
          .map((p) => p.date),
      );
      const prayerStreak = prayerDates.size;

      // Hitung streak planner nyata berdasarkan jumlah hari unik dengan >= 1 blok selesai/sebagian
      const plannerDates = new Set(
        state.plannerBlocks
          .filter((b) => b.memberId === member.id && (b.status === 'selesai' || b.status === 'sebagian'))
          .map((b) => b.date),
      );
      const plannerStreak = plannerDates.size;

      const rank = calculateChildRank({
        balance,
        tasks: myAllTasks,
        habits: state.habits.filter((h) => h.memberId === member.id),
        journals: state.journals.filter((j) => j.memberId === member.id),
        prayers: state.prayerLogs.filter((p) => p.memberId === member.id),
        qurans: state.quranLogs.filter((q) => q.memberId === member.id),
        planners: state.plannerBlocks.filter((b) => b.memberId === member.id),
        violations: state.violations.filter((v) => v.memberId === member.id),
        tierConfigs: state.rankTiers,
      });

      return {
        member,
        balance,
        prayerStreak,
        plannerStreak,
        prayerDoneToday,
        prayerStatuses: prayerMap,
        tasksDoneToday,
        tasksTotalToday: myTodayTasks.length,
        screenUsedMinutes,
        screenQuotaMinutes,
        lastQuran: lastQ ? `${lastQ.volumeOrSurah} (${lastQ.startPos}–${lastQ.endPos})` : 'Belum tercatat',
        rank,
      };
    });
  }, [
    childMembers,
    state.ledger,
    state.prayerLogs,
    state.taskInstances,
    state.screenSessions,
    state.screenQuotaMinutes,
    state.screenTimeRequests,
    state.quranLogs,
    state.plannerBlocks,
    state.habits,
    state.journals,
    state.violations,
    state.rankTiers,
  ]);

  const computedWeeklyTrend = useMemo(() => {
    const dayLabels = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const result = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const tasksDone = state.taskInstances.filter((t) => t.date === iso && t.status === 'approved').length;
      const screenMinutes = state.screenSessions
        .filter((s) => s.date === iso)
        .reduce((acc, s) => acc + s.minutes, 0);
      result.push({
        day: dayLabels[d.getDay()],
        tasksDone,
        screenMinutes,
      });
    }
    return result;
  }, [state.taskInstances, state.screenSessions]);

  const effectiveState = useMemo(
    () => ({
      ...state,
      weeklyTrend: computedWeeklyTrend,
    }),
    [state, computedWeeklyTrend],
  );

  const value: DataContextValue = {
    state: effectiveState,
    currentUser,
    children: childMembers,
    childSummaries,
    dataMode,
    cloudStatus,
    familyKey,
    setFamilyKey,

    loginParent: (email, password) => {
      const found = state.members.find(
        (m) => (m.role === 'owner' || m.role === 'guardian') && m.email?.toLowerCase() === email.trim().toLowerCase(),
      );
      if (!found) {
        toast.error('Email ortu / wali tidak ditemukan.');
        return false;
      }
      const expectedPassword = found.password ?? 'amanah123';
      if (password !== expectedPassword) {
        toast.error('Kata sandi salah. Cek kembali atau ubah di menu Keluarga.');
        return false;
      }
      setState((s) => ({ ...s, currentUserId: found.id }));
      toast.success(`Selamat datang, ${found.name}`);
      return true;
    },

    loginChild: (memberId, pin) => {
      const child = state.members.find((m) => m.id === memberId && m.role === 'child');
      if (!child || (child.pin && child.pin !== pin)) {
        toast.error('PIN 6 digit tidak cocok.');
        return false;
      }
      setState((s) => ({ ...s, currentUserId: child.id }));
      toast.success(`Assalamu'alaikum, ${child.name}!`);
      return true;
    },

    logout: () => {
      setState((s) => ({ ...s, currentUserId: null }));
    },

    resetMockData: () => {
      const fresh = createInitialMockState();
      setState(fresh);
      toast.success('Data demo direset ulang.');
    },

    resetSimulationZero: () => {
      const today = todayIsoDate();
      setState((s) => {
        const freshInstances = s.tasks
          .filter((t) => t.active)
          .flatMap((t) =>
            t.memberIds
              .map((mid) => {
                const member = s.members.find((m) => m.id === mid && m.role === 'child' && m.active);
                if (!member) return null;
                return {
                  id: `ti-${t.id}-${mid}-${Date.now()}`,
                  taskId: t.id,
                  taskTitle: t.title,
                  memberId: mid,
                  memberName: member.name,
                  date: today,
                  status: 'todo' as const,
                  points: t.points,
                  autoApproved: false,
                };
              })
              .filter((x): x is NonNullable<typeof x> => x !== null),
          );

        return {
          ...s,
          taskInstances: freshInstances,
          ledger: [],
          redemptions: [],
          rewardProposals: [],
          violations: [],
          habits: s.habits.map((h) => ({ ...h, completedDates: [] })),
          journals: [],
          plannerBlocks: [],
          prayerLogs: [],
          quranLogs: [],
          screenTimeRequests: [],
          screenSessions: [],
        };
      });
      toast.success('Simulasi awal siap! Semua poin (0), task (todo), habit, ibadah, jurnal, & planner telah direset.');
    },

    decideTask: (instanceId, decision, reason) => {
      setState((s) => {
        const target = s.taskInstances.find((t) => t.id === instanceId);
        if (!target || target.status !== 'pending') return s;
        const nextLedger = decision === 'approved'
          ? [
              {
                id: `l-${Date.now()}`,
                memberId: target.memberId,
                amount: target.points,
                source: 'task' as const,
                refId: target.id,
                note: `Task disetujui: ${target.taskTitle}`,
                createdAt: target.date || todayIsoDate(),
              },
              ...s.ledger,
            ]
          : s.ledger;
        return {
          ...s,
          taskInstances: s.taskInstances.map((t) =>
            t.id === instanceId
              ? { ...t, status: decision, rejectionReason: decision === 'rejected' ? reason || 'Perlu dirapikan lagi' : undefined }
              : t,
          ),
          ledger: nextLedger,
        };
      });
      toast.success(decision === 'approved' ? 'Task disetujui & poin masuk!' : 'Task dikembalikan untuk diulang.');
    },

    submitTask: (instanceId) => {
      setState((s) => {
        const inst = s.taskInstances.find((t) => t.id === instanceId);
        if (!inst) return s;
        const task = s.tasks.find((tk) => tk.id === inst.taskId);
        const auto = task ? !task.requiresApproval : false;
        const nextLedger = auto
          ? [
              {
                id: `l-${Date.now()}`,
                memberId: inst.memberId,
                amount: inst.points,
                source: 'task' as const,
                refId: inst.id,
                note: `Auto-approve: ${inst.taskTitle}`,
                createdAt: todayIsoDate(),
              },
              ...s.ledger,
            ]
          : s.ledger;
        toast.success(auto ? 'Hebat! Poin langsung masuk.' : 'Terkirim! Menunggu verifikasi ortu.');
        return {
          ...s,
          taskInstances: s.taskInstances.map((t) =>
            t.id === instanceId
              ? { ...t, status: auto ? 'approved' : 'pending', autoApproved: auto, rejectionReason: undefined, submittedAt: 'Baru saja' }
              : t,
          ),
          ledger: nextLedger,
        };
      });
    },

    createTask: (title, points, requiresApproval, memberIds) => {
      const id = `t-${Date.now()}`;
      setState((s) => {
        const newInstances = memberIds.map((mid) => ({
          id: `ti-${Date.now()}-${mid}`,
          taskId: id,
          taskTitle: title,
          memberId: mid,
          memberName: s.members.find((m) => m.id === mid)?.name ?? 'Anak',
          date: todayIsoDate(),
          status: 'todo' as const,
          points,
          autoApproved: false,
        }));
        return {
          ...s,
          tasks: [
            { id, title, points, weekdays: [1, 2, 3, 4, 5, 6, 7], requiresApproval, active: true, memberIds },
            ...s.tasks,
          ],
          taskInstances: [...newInstances, ...s.taskInstances],
        };
      });
      toast.success(`Task "${title}" berhasil dibuat.`);
    },

    updateTask: (taskId, updates) => {
      const clean = updates.title.trim();
      if (!clean) return;
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                title: clean,
                points: Math.max(1, Number(updates.points) || 5),
                requiresApproval: updates.requiresApproval,
                memberIds: updates.memberIds,
              }
            : t,
        ),
        taskInstances: s.taskInstances.map((ti) =>
          ti.taskId === taskId && (ti.status === 'todo' || ti.status === 'pending')
            ? { ...ti, taskTitle: clean, points: Math.max(1, Number(updates.points) || 5) }
            : ti,
        ),
      }));
      toast.success(`Task "${clean}" diperbarui.`);
    },

    deleteTask: (taskId) => {
      setState((s) => ({
        ...s,
        tasks: s.tasks.filter((t) => t.id !== taskId),
        taskInstances: s.taskInstances.filter((ti) => ti.taskId !== taskId),
      }));
      toast.success('Task dihapus.');
    },

    updateTaskInstance: (instanceId, updates) => {
      setState((s) => {
        const current = s.taskInstances.find((ti) => ti.id === instanceId);
        if (!current) return s;

        const nextPts = Math.max(1, Number(updates.points) || current.points);
        let nextLedger = s.ledger.filter(
          (l) => !(l.source === 'task' && (l.refId === instanceId || l.note.endsWith(`: ${current.taskTitle}`) && l.memberId === current.memberId && l.createdAt === current.date)),
        );

        if (updates.status === 'approved') {
          nextLedger = [
            {
              id: `l-${Date.now()}`,
              memberId: current.memberId,
              amount: nextPts,
              source: 'task',
              refId: current.id,
              note: `Task disetujui: ${current.taskTitle}`,
              createdAt: current.date || todayIsoDate(),
            },
            ...nextLedger,
          ];
        }

        return {
          ...s,
          taskInstances: s.taskInstances.map((ti) =>
            ti.id === instanceId ? { ...ti, status: updates.status, points: nextPts } : ti,
          ),
          ledger: nextLedger,
        };
      });
      toast.success('Status task anak & saldo poin diperbarui.');
    },

    deleteTaskInstance: (instanceId) => {
      setState((s) => {
        const current = s.taskInstances.find((ti) => ti.id === instanceId);
        return {
          ...s,
          taskInstances: s.taskInstances.filter((ti) => ti.id !== instanceId),
          ledger: current
            ? s.ledger.filter(
                (l) =>
                  !(
                    l.source === 'task' &&
                    (l.refId === instanceId ||
                      (l.note.endsWith(`: ${current.taskTitle}`) &&
                        l.memberId === current.memberId &&
                        l.createdAt === current.date))
                  ),
              )
            : s.ledger,
        };
      });
      toast.success('Catatan task & mutasi poin terkait dihapus.');
    },

    revertTaskToTodo: (instanceId) => {
      setState((s) => ({
        ...s,
        taskInstances: s.taskInstances.map((ti) =>
          ti.id === instanceId && ti.status === 'pending'
            ? { ...ti, status: 'todo', submittedAt: undefined }
            : ti,
        ),
      }));
      toast.info('Pengiriman task dibatalkan.');
    },

    submitManualChildTask: (memberId, title, points) => {
      const clean = title.trim();
      const member = state.members.find((m) => m.id === memberId);
      if (!clean || !member) return;
      const pts = Math.max(1, Number(points) || 5);
      setState((s) => ({
        ...s,
        taskInstances: [
          {
            id: `ti-manual-${Date.now()}`,
            taskId: `manual-${Date.now()}`,
            taskTitle: clean,
            memberId,
            memberName: member.name,
            date: todayIsoDate(),
            status: 'pending',
            points: pts,
            autoApproved: false,
            submittedAt: new Date().toTimeString().slice(0, 5),
          },
          ...s.taskInstances,
        ],
      }));
      toast.success(`Tugas manual "${clean}" dikirim ke orangtua!`);
    },

    decideRedemption: (redemptionId, decision) => {
      setState((s) => {
        const r = s.redemptions.find((x) => x.id === redemptionId);
        if (!r || r.status !== 'pending') return s;
        const nextLedger = decision === 'rejected'
          ? [
              {
                id: `l-${Date.now()}`,
                memberId: r.memberId,
                amount: r.costSnapshot,
                source: 'refund' as const,
                note: `Pengembalian poin: ${r.rewardTitle}`,
                createdAt: todayIsoDate(),
              },
              ...s.ledger,
            ]
          : s.ledger;
        return {
          ...s,
          redemptions: s.redemptions.map((x) => (x.id === redemptionId ? { ...x, status: decision } : x)),
          ledger: nextLedger,
        };
      });
      toast.success(decision === 'approved' ? 'Penukaran disetujui.' : 'Penukaran ditolak, poin dikembalikan.');
    },

    fulfillRedemption: (redemptionId) => {
      setState((s) => ({
        ...s,
        redemptions: s.redemptions.map((x) => (x.id === redemptionId ? { ...x, status: 'fulfilled' } : x)),
      }));
      toast.success('Hadiah ditandai sudah terpenuhi.');
    },

    redeemReward: (rewardId, memberId) => {
      const reward = state.rewards.find((r) => r.id === rewardId);
      const summary = childSummaries.find((c) => c.member.id === memberId);
      if (!reward || !summary) return;
      if (summary.balance < reward.costPoints) {
        toast.error('Poin belum cukup untuk hadiah ini.');
        return;
      }
      setState((s) => ({
        ...s,
        redemptions: [
          {
            id: `rd-${Date.now()}`,
            rewardId: reward.id,
            rewardTitle: reward.title,
            memberId,
            memberName: summary.member.name,
            costSnapshot: reward.costPoints,
            status: 'pending',
            createdAt: todayIsoDate(),
          },
          ...s.redemptions,
        ],
        ledger: [
          {
            id: `l-${Date.now()}`,
            memberId,
            amount: -reward.costPoints,
            source: 'redeem',
            note: `Tukar hadiah: ${reward.title}`,
            createdAt: todayIsoDate(),
          },
          ...s.ledger,
        ],
      }));
      toast.success(`Permintaan "${reward.title}" dikirim ke ortu.`);
    },

    createReward: (title, costPoints, category) => {
      setState((s) => ({
        ...s,
        rewards: [
          { id: `r-${Date.now()}`, title: title.trim(), costPoints: Math.max(1, Number(costPoints) || 50), category: category.trim() || 'Keluarga', active: true },
          ...s.rewards,
        ],
      }));
      toast.success(`Hadiah "${title}" ditambahkan.`);
    },

    updateReward: (rewardId, updates) => {
      const cleanTitle = updates.title.trim();
      if (!cleanTitle) {
        toast.error('Nama hadiah tidak boleh kosong.');
        return;
      }
      const nextCost = Math.max(1, Number(updates.costPoints) || 1);
      setState((s) => ({
        ...s,
        rewards: s.rewards.map((r) =>
          r.id === rewardId
            ? {
                ...r,
                title: cleanTitle,
                costPoints: nextCost,
                category: updates.category.trim() || 'Keluarga',
                active: updates.active,
              }
            : r,
        ),
      }));
      toast.success(`Hadiah "${cleanTitle}" (${nextCost} poin) diperbarui.`);
    },

    deleteReward: (rewardId) => {
      setState((s) => ({
        ...s,
        rewards: s.rewards.filter((r) => r.id !== rewardId),
      }));
      toast.success('Hadiah dihapus dari katalog.');
    },

    proposeReward: (memberId, title, category, note) => {
      const cleanTitle = title.trim();
      const member = state.members.find((m) => m.id === memberId);
      if (!cleanTitle || !member) return;
      setState((s) => ({
        ...s,
        rewardProposals: [
          {
            id: `rp-${Date.now()}`,
            memberId,
            memberName: member.name,
            title: cleanTitle,
            category: category.trim() || 'Lainnya',
            note: note?.trim() || undefined,
            status: 'pending',
            createdAt: todayIsoDate(),
          },
          ...s.rewardProposals,
        ],
      }));
      toast.success(`Request hadiah "${cleanTitle}" dikirim ke orangtua!`);
    },

    decideRewardProposal: (proposalId, decision, costPoints = 100, reason) => {
      setState((s) => {
        const prop = s.rewardProposals.find((p) => p.id === proposalId);
        if (!prop || prop.status !== 'pending') return s;

        const validCost = Math.max(1, Number(costPoints) || 100);
        const nextRewards =
          decision === 'approved'
            ? [{ id: `r-${Date.now()}`, title: prop.title, costPoints: validCost, category: prop.category, active: true }, ...s.rewards]
            : s.rewards;

        return {
          ...s,
          rewards: nextRewards,
          rewardProposals: s.rewardProposals.map((p) =>
            p.id === proposalId
              ? {
                  ...p,
                  status: decision,
                  assignedCostPoints: decision === 'approved' ? validCost : undefined,
                  rejectionReason: decision === 'rejected' ? reason?.trim() || 'Belum disetujui saat ini' : undefined,
                }
              : p,
          ),
        };
      });
      toast.success(
        decision === 'approved'
          ? 'Request hadiah di-ACC dan otomatis masuk ke Toko Hadiah!'
          : 'Request hadiah ditolak.',
      );
    },

    reviewScreenSession: (sessionId, action) => {
      setState((s) => ({
        ...s,
        screenSessions: action === 'delete'
          ? s.screenSessions.filter((ss) => ss.id !== sessionId)
          : s.screenSessions.map((ss) => (ss.id === sessionId ? { ...ss, needsReview: false } : ss)),
      }));
      toast.success(action === 'accept' ? 'Durasi sesi layar diterima.' : 'Sesi layar dihapus.');
    },

    startScreenTimer: (memberId) => {
      const m = state.members.find((x) => x.id === memberId);
      if (!m) return;
      const nowMs = Date.now();
      setState((s) => ({
        ...s,
        screenSessions: [
          {
            id: `ss-${nowMs}`,
            memberId,
            memberName: m.name,
            date: todayIsoDate(),
            startedAt: new Date(nowMs).toTimeString().slice(0, 5),
            startedAtMs: nowMs,
            needsReview: false,
            minutes: 0,
          },
          ...s.screenSessions,
        ],
      }));
      toast.success('Timer waktu layar dimulai.');
    },

    stopScreenTimer: (memberId) => {
      const nowMs = Date.now();
      setState((s) => ({
        ...s,
        screenSessions: s.screenSessions.map((ss) => {
          if (ss.memberId !== memberId || ss.endedAt) return ss;
          const elapsedMin = ss.startedAtMs
            ? Math.max(1, Math.round((nowMs - ss.startedAtMs) / 60000))
            : Math.max(1, ss.minutes + 15);
          return {
            ...ss,
            endedAt: new Date(nowMs).toTimeString().slice(0, 5),
            minutes: elapsedMin,
          };
        }),
      }));
      toast.success('Timer waktu layar dihentikan.');
    },

    updateScreenQuota: (minutes) => {
      const clean = Math.max(5, Math.min(360, Math.round(Number(minutes) || 60)));
      setState((s) => ({
        ...s,
        screenQuotaMinutes: clean,
      }));
      toast.success(`Batas waktu layar harian diatur ke ${clean} menit.`);
    },

    requestExtraScreenTime: (memberId, minutes, reason) => {
      const m = state.members.find((x) => x.id === memberId);
      if (!m) return;
      const reqMin = Math.max(5, Math.min(120, Math.round(Number(minutes) || 15)));
      const cleanReason = reason.trim() || 'Minta tambahan waktu layar';
      setState((s) => ({
        ...s,
        screenTimeRequests: [
          {
            id: `str-${Date.now()}`,
            memberId,
            memberName: m.name,
            date: todayIsoDate(),
            requestedMinutes: reqMin,
            reason: cleanReason,
            status: 'pending',
            createdAt: new Date().toTimeString().slice(0, 5),
          },
          ...(s.screenTimeRequests ?? []),
        ],
      }));
      toast.success(`Request tambah ${reqMin} menit dikirim ke orangtua.`);
    },

    decideScreenTimeRequest: (requestId, decision) => {
      setState((s) => ({
        ...s,
        screenTimeRequests: (s.screenTimeRequests ?? []).map((r) =>
          r.id === requestId ? { ...r, status: decision } : r,
        ),
      }));
      toast.success(decision === 'approved' ? 'Tambahan waktu layar disetujui.' : 'Request tambahan waktu ditolak.');
    },

    penalizeScreenCheat: (memberId, reason) => {
      const m = state.members.find((x) => x.id === memberId);
      if (!m) return;
      const xp = 15;
      const pts = 10;
      const id = `v-cheat-${Date.now()}`;
      setState((s) => {
        const currentBalance = s.ledger
          .filter((l) => l.memberId === memberId)
          .reduce((acc, cur) => acc + cur.amount, 0);
        const actualPtsCut = Math.min(currentBalance, pts);
        const nextLedger =
          actualPtsCut > 0
            ? [
                {
                  id: `l-${Date.now()}`,
                  memberId,
                  amount: -actualPtsCut,
                  source: 'violation' as const,
                  refId: id,
                  note: `Pelanggaran Layar: ${reason}`,
                  createdAt: todayIsoDate(),
                },
                ...s.ledger,
              ]
            : s.ledger;

        return {
          ...s,
          violations: [
            {
              id,
              memberId,
              memberName: m.name,
              title: reason,
              xpPenalty: xp,
              pointsPenalty: actualPtsCut,
              note: 'Deteksi otomatis keluar paksa / cheating saat Timer Layar',
              recordedBy: 'Sistem AmanahKu',
              date: todayIsoDate(),
            },
            ...s.violations,
          ],
          ledger: nextLedger,
        };
      });
      toast.error(`Terdeteksi keluar paksa! -${xp} XP & -${pts} poin untuk ${m.name}.`);
    },

    setPrayerStatus: (memberId, prayer, status, congregation = false) => {
      const today = todayIsoDate();
      setState((s) => {
        const exists = s.prayerLogs.some((p) => p.memberId === memberId && p.date === today && p.prayer === prayer);
        const prayerLogs = exists
          ? s.prayerLogs.map((p) =>
              p.memberId === memberId && p.date === today && p.prayer === prayer
                ? { ...p, status, congregation: status === 'berhalangan' ? false : congregation }
                : p,
            )
          : [...s.prayerLogs, { memberId, date: today, prayer, status, congregation }];
        return { ...s, prayerLogs };
      });
      toast.success(`Sholat ${prayer} diperbarui: ${status}`);
    },

    signQuranLog: (quranId) => {
      const signer = currentUser?.name ?? 'Ortu';
      setState((s) => ({
        ...s,
        quranLogs: s.quranLogs.map((q) => (q.id === quranId ? { ...q, signedBy: signer } : q)),
      }));
      toast.success('Catatan mengaji sudah diparaf.');
    },

    addPlannerBlock: (block) => {
      const overlap = state.plannerBlocks.some(
        (b) =>
          b.memberId === block.memberId &&
          b.date === block.date &&
          block.startTime < b.endTime &&
          block.endTime > b.startTime,
      );
      if (overlap) {
        toast.error('Blok waktu bertabrakan dengan agenda lain.');
        return false;
      }
      setState((s) => ({
        ...s,
        plannerBlocks: [
          ...s.plannerBlocks,
          { ...block, id: `pb-${Date.now()}`, status: 'direncanakan' as const },
        ].sort((a, b) => a.startTime.localeCompare(b.startTime)),
      }));
      toast.success('Agenda ditambahkan ke planner.');
      return true;
    },

    updateAgendaResult: (blockId, status, actualValue) => {
      setState((s) => ({
        ...s,
        plannerBlocks: s.plannerBlocks.map((b) =>
          b.id === blockId ? { ...b, status, actualValue: actualValue ?? b.actualValue } : b,
        ),
      }));
      toast.success('Capaian agenda disimpan.');
    },

    deletePlannerBlock: (blockId) => {
      setState((s) => ({
        ...s,
        plannerBlocks: s.plannerBlocks.filter((b) => b.id !== blockId),
      }));
      toast.success('Blok agenda dihapus.');
    },

    commentPlannerBlock: (blockId, comment) => {
      setState((s) => ({
        ...s,
        plannerBlocks: s.plannerBlocks.map((b) =>
          b.id === blockId ? { ...b, parentComment: comment.trim() || undefined } : b,
        ),
      }));
      toast.success('Komentar ortu disimpan.');
    },

    signAgreement: (memberId) => {
      setState((s) => ({
        ...s,
        agreement: {
          ...s.agreement,
          signedMemberIds: Array.from(new Set([...s.agreement.signedMemberIds, memberId])),
        },
      }));
      toast.success('Kesepakatan keluarga ditandatangani.');
    },

    updateAgreementRules: (rules) => {
      const cleaned = rules.map((r) => r.trim()).filter(Boolean);
      if (cleaned.length === 0) {
        toast.error('Tambahkan minimal 1 poin kesepakatan.');
        return;
      }
      setState((s) => ({
        ...s,
        agreement: {
          version: s.agreement.version + 1,
          rules: cleaned,
          signedMemberIds: currentUser ? [currentUser.id] : [],
          updatedAt: todayIsoDate(),
        },
      }));
      toast.success('Kesepakatan diperbarui ke versi baru. Anggota lain perlu menyetujui ulang.');
    },

    adjustPoints: (memberId, amount, note) => {
      setState((s) => ({
        ...s,
        ledger: [
          { id: `l-${Date.now()}`, memberId, amount, source: 'adjustment', note, createdAt: todayIsoDate() },
          ...s.ledger,
        ],
      }));
      toast.success('Koreksi poin dicatat ke ledger.');
    },

    addParentMemo: (memberId, message) => {
      const clean = message.trim();
      if (!clean) {
        toast.error('Pesan tidak boleh kosong.');
        return;
      }
      const author = currentUser?.name ?? 'Ortu';
      setState((s) => ({
        ...s,
        parentMemos: [
          {
            id: `memo-${Date.now()}`,
            memberId,
            message: clean,
            authorName: author,
            createdAt: todayIsoDate(),
          },
          ...(s.parentMemos ?? []),
        ],
      }));
      toast.success('Pesan / memo untuk anak terkirim!');
    },

    deleteParentMemo: (memoId) => {
      setState((s) => ({
        ...s,
        parentMemos: (s.parentMemos ?? []).filter((m) => m.id !== memoId),
      }));
      toast.success('Memo dihapus.');
    },

    updateFamilyName: (name) => {
      const clean = name.trim();
      if (!clean) {
        toast.error('Nama keluarga tidak boleh kosong.');
        return;
      }
      setState((s) => ({
        ...s,
        family: {
          ...s.family,
          name: clean,
        },
      }));
      toast.success(`Nama keluarga diperbarui menjadi "${clean}".`);
    },

    updateMember: (memberId, updates) => {
      const cleanName = updates.name.trim();
      if (!cleanName) {
        toast.error('Nama tidak boleh kosong.');
        return;
      }
      setState((s) => ({
        ...s,
        members: s.members.map((m) =>
          m.id === memberId
            ? {
                ...m,
                name: cleanName,
                email: m.role !== 'child' && updates.email !== undefined ? updates.email.trim() : m.email,
                password:
                  m.role !== 'child' && updates.password !== undefined && updates.password.trim()
                    ? updates.password.trim()
                    : m.password,
                pin: m.role === 'child' && updates.pin && /^\d{6}$/.test(updates.pin) ? updates.pin : m.pin,
                avatarUrl: updates.avatarUrl === null ? undefined : updates.avatarUrl !== undefined ? updates.avatarUrl : m.avatarUrl,
                avatarConfig: updates.avatarConfig !== undefined ? updates.avatarConfig : m.avatarConfig,
              }
            : m,
        ),
        taskInstances: s.taskInstances.map((ti) => (ti.memberId === memberId ? { ...ti, memberName: cleanName } : ti)),
        redemptions: s.redemptions.map((rd) => (rd.memberId === memberId ? { ...rd, memberName: cleanName } : rd)),
        quranLogs: s.quranLogs.map((q) => (q.memberId === memberId ? { ...q, memberName: cleanName } : q)),
        screenSessions: s.screenSessions.map((ss) => (ss.memberId === memberId ? { ...ss, memberName: cleanName } : ss)),
      }));
      toast.success(`Profil "${cleanName}" berhasil diperbarui.`);
    },

    addMember: (role, name, secret) => {
      const cleanName = name.trim();
      if (!cleanName) {
        toast.error('Nama tidak boleh kosong.');
        return;
      }
      const colors = ['bg-sky-600', 'bg-emerald-600', 'bg-amber-500', 'bg-indigo-600', 'bg-rose-500'];
      const color = colors[state.members.length % colors.length];
      setState((s) => ({
        ...s,
        members: [
          ...s.members,
          {
            id: `m-${Date.now()}`,
            familyId: s.family.id,
            role,
            name: cleanName,
            email: role !== 'child' ? secret.trim() : undefined,
            password: role !== 'child' ? 'amanah123' : undefined,
            pin: role === 'child' ? secret.trim() : undefined,
            avatarColor: color,
            active: true,
          },
        ],
      }));
      toast.success(`Anggota "${cleanName}" ditambahkan.`);
    },

    deleteMember: (memberId) => {
      const target = state.members.find((m) => m.id === memberId);
      if (!target) return;
      if (target.role === 'owner' || target.id === currentUser?.id) {
        toast.error('Akun Ortu Utama yang sedang aktif tidak dapat dihapus.');
        return;
      }
      setState((s) => ({
        ...s,
        members: s.members.filter((m) => m.id !== memberId),
        tasks: s.tasks.map((t) => ({ ...t, memberIds: t.memberIds.filter((id) => id !== memberId) })),
        taskInstances: s.taskInstances.filter((ti) => ti.memberId !== memberId),
        redemptions: s.redemptions.filter((rd) => rd.memberId !== memberId),
        rewardProposals: s.rewardProposals.filter((rp) => rp.memberId !== memberId),
        ledger: s.ledger.filter((l) => l.memberId !== memberId),
        violations: s.violations.filter((v) => v.memberId !== memberId),
        habits: s.habits.filter((h) => h.memberId !== memberId),
        journals: s.journals.filter((j) => j.memberId !== memberId),
        plannerBlocks: s.plannerBlocks.filter((pb) => pb.memberId !== memberId),
        prayerLogs: s.prayerLogs.filter((pl) => pl.memberId !== memberId),
        quranLogs: s.quranLogs.filter((q) => q.memberId !== memberId),
        screenSessions: s.screenSessions.filter((ss) => ss.memberId !== memberId),
        agreement: {
          ...s.agreement,
          signedMemberIds: s.agreement.signedMemberIds.filter((id) => id !== memberId),
        },
      }));
      toast.success(`Anggota "${target.name}" telah dihapus.`);
    },

    updatePrayerReminder: (settings) => {
      setState((s) => ({ ...s, prayerReminder: settings }));
      toast.success('Pengaturan pengingat waktu sholat disimpan.');
    },

    syncPrayerTimes: async (cityId, cityName, silent = false) => {
      const targetId = cityId ?? state.family.prayerCityId ?? '1614';
      const targetName = cityName ?? state.family.city;
      const today = todayIsoDate();
      try {
        const times = await fetchPrayerTimesByDate(targetId, today);
        setState((s) => ({
          ...s,
          family: { ...s.family, prayerCityId: targetId, city: targetName },
          prayerTimes: times,
          prayerLastSyncedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        }));
        if (!silent) toast.success(`Jadwal sholat diperbarui (${targetName}).`);
      } catch {
        if (!silent) toast.error('Gagal memperbarui jadwal sholat. Periksa koneksi internet.');
      }
    },

    addQuranLog: (memberId, mode, volumeOrSurah, startPos, endPos) => {
      const member = state.members.find((m) => m.id === memberId);
      if (!member) return;
      setState((s) => ({
        ...s,
        quranLogs: [
          {
            id: `q-${Date.now()}`,
            memberId,
            memberName: member.name,
            date: todayIsoDate(),
            mode,
            volumeOrSurah,
            startPos,
            endPos,
          },
          ...s.quranLogs,
        ],
      }));
      toast.success(`Posisi mengaji disimpan: ${volumeOrSurah} (${startPos}–${endPos})`);
    },

    toggleHabit: (habitId, date) => {
      const target = state.habits.find((h) => h.id === habitId);
      if (!target) return;
      const isDone = target.completedDates.includes(date);
      const nextCompleted = isDone
        ? target.completedDates.filter((d) => d !== date)
        : [...target.completedDates, date];

      setState((s) => {
        let nextPrayerLogs = s.prayerLogs;
        if (target.linkedPrayer) {
          const nextPrayerStatus: PrayerStatus = isDone ? 'belum' : 'sudah';
          const exists = s.prayerLogs.some(
            (p) => p.memberId === target.memberId && p.date === date && p.prayer === target.linkedPrayer,
          );
          nextPrayerLogs = exists
            ? s.prayerLogs.map((p) =>
                p.memberId === target.memberId && p.date === date && p.prayer === target.linkedPrayer
                  ? { ...p, status: nextPrayerStatus }
                  : p,
              )
            : [
                ...s.prayerLogs,
                { memberId: target.memberId, date, prayer: target.linkedPrayer, status: nextPrayerStatus, congregation: false },
              ];
        }
        return {
          ...s,
          habits: s.habits.map((h) => (h.id === habitId ? { ...h, completedDates: nextCompleted } : h)),
          prayerLogs: nextPrayerLogs,
        };
      });

      toast.success(isDone ? 'Habit dibatalkan.' : `Hebat! +${target.stars}⭐ habit selesai`);
    },

    addHabit: (memberId, title, time, stars, linkedPrayer) => {
      const clean = title.trim();
      if (!clean) return;
      setState((s) => ({
        ...s,
        habits: [
          ...s.habits,
          {
            id: `h-${Date.now()}`,
            memberId,
            title: clean,
            time,
            stars: Math.max(1, Number(stars) || 1),
            linkedPrayer,
            completedDates: [],
          },
        ],
      }));
      toast.success(`Habit "${clean}" ditambahkan.`);
    },

    updateHabit: (habitId, updates) => {
      const clean = updates.title.trim();
      if (!clean) return;
      setState((s) => ({
        ...s,
        habits: s.habits.map((h) =>
          h.id === habitId
            ? {
                ...h,
                title: clean,
                time: updates.time,
                stars: Math.max(1, Number(updates.stars) || 1),
                linkedPrayer: updates.linkedPrayer,
              }
            : h,
        ),
      }));
      toast.success('Habit diperbarui.');
    },

    deleteHabit: (habitId) => {
      setState((s) => ({
        ...s,
        habits: s.habits.filter((h) => h.id !== habitId),
      }));
      toast.success('Habit dihapus.');
    },

    submitJournal: (memberId, date, activities, schoolLearnings, schoolChallenges) => {
      const member = state.members.find((m) => m.id === memberId);
      if (!member) return;
      setState((s) => ({
        ...s,
        journals: [
          {
            id: `j-${Date.now()}`,
            memberId,
            memberName: member.name,
            date,
            activities: activities.trim(),
            schoolLearnings: schoolLearnings.trim(),
            schoolChallenges: schoolChallenges.trim(),
            status: 'submitted',
            createdAt: todayIsoDate(),
          },
          ...s.journals,
        ],
      }));
      toast.success('Jurnal harian berhasil dikirim ke orangtua!');
    },

    reviewJournal: (journalId, parentComment, rewardPoints) => {
      const reviewer = currentUser?.name ?? 'Ortu';
      const pts = Math.max(0, Number(rewardPoints) || 0);

      setState((s) => {
        const target = s.journals.find((j) => j.id === journalId);
        if (!target) return s;

        const alreadyRewarded = target.status === 'reviewed';
        const nextLedger =
          !alreadyRewarded && pts > 0
            ? [
                {
                  id: `l-${Date.now()}`,
                  memberId: target.memberId,
                  amount: pts,
                  source: 'journal' as const,
                  note: `Reward jurnal harian (${target.date})`,
                  createdAt: target.date || todayIsoDate(),
                },
                ...s.ledger,
              ]
            : s.ledger;

        return {
          ...s,
          journals: s.journals.map((j) =>
            j.id === journalId
              ? {
                  ...j,
                  status: 'reviewed',
                  parentComment: parentComment.trim() || 'Terima kasih sudah berbagi cerita hari ini!',
                  rewardPoints: alreadyRewarded ? j.rewardPoints : pts,
                  reviewedBy: reviewer,
                }
              : j,
          ),
          ledger: nextLedger,
        };
      });

      toast.success(pts > 0 ? `Jurnal direview & +${pts} poin reward diberikan!` : 'Review jurnal disimpan.');
    },

    updateRankTiers: (tiers) => {
      setState((s) => ({ ...s, rankTiers: tiers }));
      toast.success('Pengaturan 10 Tier Rank berhasil disimpan.');
    },

    resetRankTiers: () => {
      setState((s) => ({ ...s, rankTiers: DEFAULT_RANK_TIER_CONFIGS }));
      toast.success('Pengaturan 10 Tier Rank dikembalikan ke default.');
    },

    recordViolation: (memberId, title, xpPenalty, pointsPenalty, note) => {
      const cleanTitle = title.trim();
      const member = state.members.find((m) => m.id === memberId);
      if (!cleanTitle || !member) return;

      const xp = Math.max(0, Number(xpPenalty) || 0);
      const pts = Math.max(0, Number(pointsPenalty) || 0);
      const id = `v-${Date.now()}`;
      const recorder = currentUser?.name ?? 'Ortu';

      setState((s) => {
        const currentBalance = s.ledger
          .filter((l) => l.memberId === memberId)
          .reduce((acc, cur) => acc + cur.amount, 0);
        const actualPtsCut = Math.min(currentBalance, pts);

        const nextLedger =
          actualPtsCut > 0
            ? [
                {
                  id: `l-${Date.now()}`,
                  memberId,
                  amount: -actualPtsCut,
                  source: 'violation' as const,
                  refId: id,
                  note: `Pelanggaran: ${cleanTitle}`,
                  createdAt: todayIsoDate(),
                },
                ...s.ledger,
              ]
            : s.ledger;

        return {
          ...s,
          violations: [
            {
              id,
              memberId,
              memberName: member.name,
              title: cleanTitle,
              xpPenalty: xp,
              pointsPenalty: actualPtsCut,
              note: note?.trim() || undefined,
              recordedBy: recorder,
              date: todayIsoDate(),
            },
            ...s.violations,
          ],
          ledger: nextLedger,
        };
      });

      toast.warning(`Pelanggaran dicatat untuk ${member.name}: -${xp} XP${pts > 0 ? ` & potong poin` : ''}.`);
    },

    deleteViolation: (violationId) => {
      setState((s) => ({
        ...s,
        violations: s.violations.filter((v) => v.id !== violationId),
        ledger: s.ledger.filter((l) => !(l.source === 'violation' && l.refId === violationId)),
      }));
      toast.success('Catatan pelanggaran dihapus & XP/poin dipulihkan.');
    },
  };

  return <DataContext.Provider value={value}>{slot}</DataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useAppData must be used within DataProvider');
  return ctx;
}

export function isParentRole(role?: Role | null): boolean {
  return role === 'owner' || role === 'guardian';
}
