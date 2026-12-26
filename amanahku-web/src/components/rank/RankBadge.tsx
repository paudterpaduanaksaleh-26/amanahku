import { Crown, Sparkles, Star } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import type { RankStatus } from '@/lib/domain/rank';
import { cn } from '@/lib/utils';

export function RankEmblem({ rank, size = 'md' }: { rank: RankStatus; size?: 'sm' | 'md' | 'lg' }) {
  const dims = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-14 w-14' : 'h-10 w-10';
  const iconDims = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-7 w-7' : 'h-5 w-5';

  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md ring-2',
        rank.tier.gradient,
        rank.tier.ringColor,
        dims,
      )}
    >
      <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full opacity-25" aria-hidden="true">
        <path
          d="M20 3 L35 10 V21 C35 30 27 36 20 38 C13 36 5 30 5 21 V10 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
      {rank.tier.id === 'glory' || rank.tier.id === 'mythic' ? (
        <Crown className={iconDims} />
      ) : rank.tier.id === 'legend' || rank.tier.id === 'epic' ? (
        <Sparkles className={iconDims} />
      ) : (
        <Star className={cn(iconDims, 'fill-white/90')} />
      )}
    </div>
  );
}

export function RankBadgePill({ rank }: { rank: RankStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1',
        rank.tier.badgeBg,
        rank.tier.textColor,
        rank.tier.ringColor,
      )}
    >
      <span className={cn('h-2 w-2 rounded-full bg-gradient-to-r', rank.tier.gradient)} />
      {rank.tier.name} {rank.division}
    </span>
  );
}

export function RankBreakdownGrid({ rank }: { rank: RankStatus }) {
  const b = rank.breakdown;
  const rows = [
    {
      label: 'Saldo Poin Aktif',
      sub: 'Ledger poin saat ini',
      val: `+${b.balanceXp}`,
      positive: true,
    },
    {
      label: 'Task Selesai',
      sub: `${b.approvedTaskCount} task disetujui (2× poin)`,
      val: `+${b.approvedTasksXp}`,
      positive: true,
    },
    {
      label: 'Habit Training',
      sub: `${b.habitStarsCount} bintang terkumpul (×10 XP)`,
      val: `+${b.habitsXp}`,
      positive: true,
    },
    {
      label: 'Sholat 5 Waktu',
      sub: `${b.prayerCount} waktu (${b.congregationCount} jamaah)`,
      val: `+${b.prayersXp}`,
      positive: true,
    },
    {
      label: 'Mengaji',
      sub: `${b.quranCount} sesi (${b.quranSignedCount} diparaf)`,
      val: `+${b.quranXp}`,
      positive: true,
    },
    {
      label: 'Jurnal Harian',
      sub: `${b.journalCount} jurnal (${b.journalReviewedCount} direview)`,
      val: `+${b.journalsXp}`,
      positive: true,
    },
    {
      label: 'Planner Harian',
      sub: `${b.plannerBlockCount} blok (${b.plannerDoneCount} selesai)`,
      val: `+${b.plannerXp}`,
      positive: true,
    },
  ];

  if (b.penaltyXp > 0) {
    rows.push({
      label: 'Penalti Task Ditolak',
      sub: `${b.rejectedCount} task ditolak (-10 XP/task)`,
      val: `-${b.penaltyXp}`,
      positive: false,
    });
  }

  if (b.violationPenaltyXp > 0) {
    rows.push({
      label: 'Pelanggaran',
      sub: `${b.violationCount} temuan orangtua`,
      val: `-${b.violationPenaltyXp}`,
      positive: false,
    });
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {rows.map((r) => (
        <div
          key={r.label}
          className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/40"
        >
          <div className="min-w-0 pr-2">
            <p className="truncate font-semibold text-slate-800 dark:text-slate-100">{r.label}</p>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{r.sub}</p>
          </div>
          <span className={cn('shrink-0 font-bold', r.positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600')}>
            {r.val} XP
          </span>
        </div>
      ))}
    </div>
  );
}

export function RankShowcaseCard({ rank }: { rank: RankStatus }) {
  return (
    <div className="bento-card relative overflow-hidden p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <RankEmblem rank={rank} size="lg" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Rank AmanahKu
              </span>
              <RankBadgePill rank={rank} />
            </div>
            <p className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {rank.xp} XP
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {rank.nextTier
                ? `Butuh ${rank.xpToNext} XP lagi untuk naik ke ${rank.nextTier.name}`
                : 'Peringkat tertinggi tercapai! Pertahankan istiqomahmu.'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3.5 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <span>{rank.tier.name} {rank.division}</span>
          <span>{rank.nextTier ? `${rank.progressPercent}% menuju ${rank.nextTier.name}` : 'MAX'}</span>
        </div>
        <Progress value={rank.progressPercent} barClassName={`bg-gradient-to-r ${rank.tier.gradient}`} />
      </div>

      <div className="mt-3.5">
        <RankBreakdownGrid rank={rank} />
      </div>
    </div>
  );
}
