import type { DailyJournal, HabitItem, PlannerBlock, PrayerLog, QuranLog, TaskInstance, ViolationLog } from '@/lib/data/types';

export type RankTierId =
  | 'warrior'
  | 'elite'
  | 'master'
  | 'grandmaster'
  | 'epic'
  | 'legend'
  | 'mythic'
  | 'honor'
  | 'glory'
  | 'immortal';

export type RankThemeKey =
  | 'emerald'
  | 'bronze'
  | 'slate'
  | 'amber'
  | 'sky'
  | 'orange'
  | 'fuchsia'
  | 'indigo'
  | 'purple'
  | 'crimson';

export const RANK_THEME_PRESETS: Record<
  RankThemeKey,
  { label: string; heroGradient: string; swatch: string }
> = {
  bronze: {
    label: 'Perunggu (Warrior)',
    heroGradient: 'from-amber-700 via-stone-700 to-stone-900',
    swatch: 'bg-amber-700',
  },
  slate: {
    label: 'Perak Baja (Elite)',
    heroGradient: 'from-slate-600 via-slate-700 to-slate-900',
    swatch: 'bg-slate-600',
  },
  amber: {
    label: 'Emas (Master)',
    heroGradient: 'from-amber-500 via-amber-600 to-orange-700',
    swatch: 'bg-amber-500',
  },
  sky: {
    label: 'Biru Langit (Grand Master)',
    heroGradient: 'from-sky-500 via-cyan-600 to-blue-800',
    swatch: 'bg-sky-500',
  },
  emerald: {
    label: 'Zamrud (Epic)',
    heroGradient: 'from-emerald-600 via-emerald-700 to-teal-800',
    swatch: 'bg-emerald-600',
  },
  orange: {
    label: 'Api Jingga (Legend)',
    heroGradient: 'from-orange-500 via-amber-600 to-rose-700',
    swatch: 'bg-orange-500',
  },
  fuchsia: {
    label: 'Magenta (Mythic)',
    heroGradient: 'from-fuchsia-600 via-purple-700 to-indigo-900',
    swatch: 'bg-fuchsia-600',
  },
  indigo: {
    label: 'Safir (Mythical Honor)',
    heroGradient: 'from-indigo-600 via-blue-700 to-violet-900',
    swatch: 'bg-indigo-600',
  },
  purple: {
    label: 'Ungu Agung (Mythical Glory)',
    heroGradient: 'from-purple-600 via-fuchsia-700 to-amber-600',
    swatch: 'bg-purple-600',
  },
  crimson: {
    label: 'Merah Abadi (Mythical Immortal)',
    heroGradient: 'from-rose-600 via-red-700 to-amber-600',
    swatch: 'bg-rose-600',
  },
};

export interface RankTierConfig {
  id: RankTierId;
  name: string;
  minXp: number;
  themeKey?: RankThemeKey;
}

export interface RankTier extends RankTierConfig {
  maxXp: number | null;
  iconUrl: string;
  themeKey: RankThemeKey;
  heroGradient: string;
  gradient: string;
  ringColor: string;
  textColor: string;
  badgeBg: string;
}

export const RANK_TIERS: RankTier[] = [
  {
    id: 'warrior',
    name: 'Warrior',
    minXp: 0,
    maxXp: 99,
    iconUrl: '/icons/ranks/warrior.png',
    themeKey: 'bronze',
    heroGradient: RANK_THEME_PRESETS.bronze.heroGradient,
    gradient: 'from-amber-700 via-orange-800 to-stone-800',
    ringColor: 'ring-amber-600/40',
    textColor: 'text-amber-800 dark:text-amber-300',
    badgeBg: 'bg-amber-100/80 dark:bg-amber-900/30',
  },
  {
    id: 'elite',
    name: 'Elite',
    minXp: 100,
    maxXp: 199,
    iconUrl: '/icons/ranks/elite.png',
    themeKey: 'slate',
    heroGradient: RANK_THEME_PRESETS.slate.heroGradient,
    gradient: 'from-slate-400 via-slate-500 to-slate-700',
    ringColor: 'ring-slate-400/50',
    textColor: 'text-slate-700 dark:text-slate-200',
    badgeBg: 'bg-slate-200/80 dark:bg-slate-800',
  },
  {
    id: 'master',
    name: 'Master',
    minXp: 200,
    maxXp: 349,
    iconUrl: '/icons/ranks/master.png',
    themeKey: 'amber',
    heroGradient: RANK_THEME_PRESETS.amber.heroGradient,
    gradient: 'from-yellow-400 via-amber-500 to-orange-600',
    ringColor: 'ring-amber-400/60',
    textColor: 'text-amber-700 dark:text-amber-300',
    badgeBg: 'bg-amber-100 dark:bg-amber-500/20',
  },
  {
    id: 'grandmaster',
    name: 'Grand Master',
    minXp: 350,
    maxXp: 549,
    iconUrl: '/icons/ranks/grandmaster.png',
    themeKey: 'sky',
    heroGradient: RANK_THEME_PRESETS.sky.heroGradient,
    gradient: 'from-sky-400 via-cyan-500 to-blue-700',
    ringColor: 'ring-sky-400/60',
    textColor: 'text-sky-700 dark:text-sky-300',
    badgeBg: 'bg-sky-100 dark:bg-sky-500/20',
  },
  {
    id: 'epic',
    name: 'Epic',
    minXp: 550,
    maxXp: 799,
    iconUrl: '/icons/ranks/epic.png',
    themeKey: 'emerald',
    heroGradient: RANK_THEME_PRESETS.emerald.heroGradient,
    gradient: 'from-emerald-400 via-teal-500 to-emerald-700',
    ringColor: 'ring-emerald-400/60',
    textColor: 'text-emerald-700 dark:text-emerald-300',
    badgeBg: 'bg-emerald-100 dark:bg-emerald-500/20',
  },
  {
    id: 'legend',
    name: 'Legend',
    minXp: 800,
    maxXp: 1099,
    iconUrl: '/icons/ranks/legend.png',
    themeKey: 'orange',
    heroGradient: RANK_THEME_PRESETS.orange.heroGradient,
    gradient: 'from-amber-400 via-orange-500 to-rose-600',
    ringColor: 'ring-amber-400/70',
    textColor: 'text-amber-700 dark:text-amber-300',
    badgeBg: 'bg-amber-100 dark:bg-amber-500/20',
  },
  {
    id: 'mythic',
    name: 'Mythic',
    minXp: 1100,
    maxXp: 1499,
    iconUrl: '/icons/ranks/mythic.png',
    themeKey: 'fuchsia',
    heroGradient: RANK_THEME_PRESETS.fuchsia.heroGradient,
    gradient: 'from-fuchsia-500 via-purple-600 to-amber-500',
    ringColor: 'ring-fuchsia-400/70',
    textColor: 'text-fuchsia-700 dark:text-fuchsia-300',
    badgeBg: 'bg-fuchsia-100 dark:bg-fuchsia-500/20',
  },
  {
    id: 'honor',
    name: 'Mythical Honor',
    minXp: 1500,
    maxXp: 1999,
    iconUrl: '/icons/ranks/honor.png',
    themeKey: 'indigo',
    heroGradient: RANK_THEME_PRESETS.indigo.heroGradient,
    gradient: 'from-indigo-500 via-sky-500 to-violet-700',
    ringColor: 'ring-indigo-400/70',
    textColor: 'text-indigo-700 dark:text-indigo-300',
    badgeBg: 'bg-indigo-100 dark:bg-indigo-500/20',
  },
  {
    id: 'glory',
    name: 'Mythical Glory',
    minXp: 2000,
    maxXp: 2599,
    iconUrl: '/icons/ranks/glory.png',
    themeKey: 'purple',
    heroGradient: RANK_THEME_PRESETS.purple.heroGradient,
    gradient: 'from-amber-400 via-fuchsia-500 to-purple-700',
    ringColor: 'ring-amber-400/80',
    textColor: 'text-purple-700 dark:text-amber-300',
    badgeBg: 'bg-gradient-to-r from-amber-100 to-purple-100 dark:from-amber-500/20 dark:to-purple-500/20',
  },
  {
    id: 'immortal',
    name: 'Mythical Immortal',
    minXp: 2600,
    maxXp: null,
    iconUrl: '/icons/ranks/immortal.png',
    themeKey: 'crimson',
    heroGradient: RANK_THEME_PRESETS.crimson.heroGradient,
    gradient: 'from-rose-500 via-amber-400 to-red-700',
    ringColor: 'ring-rose-400/80',
    textColor: 'text-rose-700 dark:text-amber-300',
    badgeBg: 'bg-gradient-to-r from-rose-100 to-amber-100 dark:from-rose-500/20 dark:to-amber-500/20',
  },
];

export const DEFAULT_RANK_TIER_CONFIGS: RankTierConfig[] = RANK_TIERS.map((t) => ({
  id: t.id,
  name: t.name,
  minXp: t.minXp,
  themeKey: t.themeKey,
}));

export function resolveRankTiers(configs?: RankTierConfig[]): RankTier[] {
  const source = configs && configs.length === RANK_TIERS.length ? configs : DEFAULT_RANK_TIER_CONFIGS;
  const merged = RANK_TIERS.map((base, i) => {
    const custom = source.find((c) => c.id === base.id) ?? source[i];
    const themeKey =
      custom?.themeKey && custom.themeKey in RANK_THEME_PRESETS ? custom.themeKey : base.themeKey;
    return {
      ...base,
      name: custom?.name?.trim() || base.name,
      minXp: i === 0 ? 0 : Math.max(1, Number(custom?.minXp ?? base.minXp)),
      themeKey,
      heroGradient: RANK_THEME_PRESETS[themeKey].heroGradient,
    };
  }).sort((a, b) => a.minXp - b.minXp);

  return merged.map((tier, i) => ({
    ...tier,
    maxXp: merged[i + 1] ? merged[i + 1].minXp - 1 : null,
  }));
}

export interface RankBreakdown {
  balanceXp: number;
  approvedTasksXp: number;
  approvedTaskCount: number;
  tasksXp: number;
  habitsXp: number;
  habitStarsCount: number;
  journalsXp: number;
  journalCount: number;
  journalReviewedCount: number;
  prayersXp: number;
  prayerCount: number;
  congregationCount: number;
  quranXp: number;
  quranCount: number;
  quranSignedCount: number;
  plannerXp: number;
  plannerBlockCount: number;
  plannerDoneCount: number;
  penaltyXp: number;
  rejectedCount: number;
  violationPenaltyXp: number;
  violationCount: number;
}

export interface RankStatus {
  xp: number;
  tier: RankTier;
  division: 'III' | 'II' | 'I' | '★';
  nextTier: RankTier | null;
  progressPercent: number;
  xpToNext: number;
  breakdown: RankBreakdown;
}

export function calculateChildRank(params: {
  balance: number;
  tasks: TaskInstance[];
  habits: HabitItem[];
  journals: DailyJournal[];
  prayers: PrayerLog[];
  qurans: QuranLog[];
  planners: PlannerBlock[];
  violations?: ViolationLog[];
  tierConfigs?: RankTierConfig[];
}): RankStatus {
  const { balance, tasks, habits, journals, prayers, qurans, planners, violations = [], tierConfigs } = params;
  const tiers = resolveRankTiers(tierConfigs);

  const approvedTasks = tasks.filter((t) => t.status === 'approved');
  const approvedTasksXp = approvedTasks.reduce((acc, t) => acc + t.points * 2, 0);
  const rejectedCount = tasks.filter((t) => t.status === 'rejected').length;
  const rejectedPenalty = rejectedCount * 10;

  const habitStarsCount = habits.reduce((acc, h) => acc + h.completedDates.length * h.stars, 0);
  const habitsXp = habitStarsCount * 10;

  const journalCount = journals.length;
  const journalReviewedCount = journals.filter((j) => j.status === 'reviewed').length;
  const journalsXp = journals.reduce((acc, j) => acc + (j.status === 'reviewed' ? 40 : 25), 0);

  const activePrayers = prayers.filter((p) => p.status !== 'belum');
  const prayerCount = activePrayers.length;
  const congregationCount = activePrayers.filter((p) => p.congregation).length;
  const prayersXp = activePrayers.reduce((acc, p) => acc + 15 + (p.congregation ? 10 : 0), 0);

  const quranCount = qurans.length;
  const quranSignedCount = qurans.filter((q) => Boolean(q.signedBy)).length;
  const quranXp = qurans.reduce((acc, q) => acc + 25 + (q.signedBy ? 10 : 0), 0);

  const plannerBlockCount = planners.length;
  const plannerDoneCount = planners.filter((b) => b.status === 'selesai').length;
  const plannerXp = planners.reduce((acc, b) => {
    const bonus = b.status === 'selesai' ? 15 : b.status === 'sebagian' ? 8 : 0;
    return acc + 10 + bonus;
  }, 0);

  const balanceXp = Math.max(0, balance);

  const violationCount = violations.length;
  const violationPenaltyXp = violations.reduce((acc, v) => acc + Math.max(0, v.xpPenalty), 0);

  const rawXp =
    balanceXp +
    approvedTasksXp +
    habitsXp +
    journalsXp +
    prayersXp +
    quranXp +
    plannerXp -
    rejectedPenalty -
    violationPenaltyXp;

  const xp = Math.max(0, rawXp);

  let tierIndex = 0;
  for (let i = tiers.length - 1; i >= 0; i--) {
    if (xp >= tiers[i].minXp) {
      tierIndex = i;
      break;
    }
  }

  const tier = tiers[tierIndex];
  const nextTier = tiers[tierIndex + 1] ?? null;

  let progressPercent = 100;
  let xpToNext = 0;
  let division: RankStatus['division'] = '★';

  if (nextTier) {
    const span = Math.max(1, nextTier.minXp - tier.minXp);
    const gained = xp - tier.minXp;
    progressPercent = Math.max(0, Math.min(100, Math.round((gained / span) * 100)));
    xpToNext = Math.max(0, nextTier.minXp - xp);
    const ratio = gained / span;
    division = ratio < 0.34 ? 'III' : ratio < 0.67 ? 'II' : 'I';
  }

  return {
    xp,
    tier,
    division,
    nextTier,
    progressPercent,
    xpToNext,
    breakdown: {
      balanceXp,
      approvedTasksXp,
      approvedTaskCount: approvedTasks.length,
      tasksXp: approvedTasksXp + balanceXp,
      habitsXp,
      habitStarsCount,
      journalsXp,
      journalCount,
      journalReviewedCount,
      prayersXp,
      prayerCount,
      congregationCount,
      quranXp,
      quranCount,
      quranSignedCount,
      plannerXp,
      plannerBlockCount,
      plannerDoneCount,
      penaltyXp: rejectedPenalty,
      rejectedCount,
      violationPenaltyXp,
      violationCount,
    },
  };
}
