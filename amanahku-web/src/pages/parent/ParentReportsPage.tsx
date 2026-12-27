import { AlertTriangle, BookHeart, BookOpen, Calendar, CheckCircle2, Clock, ListChecks, MoonStar, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ParentShell } from '@/components/layout/ParentShell';
import { RankBadgePill } from '@/components/rank/RankBadge';
import { Badge } from '@/components/ui/badge';
import { CalendarMonth, type CalendarDateMarkers } from '@/components/ui/calendar-month';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppData } from '@/lib/data/DataContext';
import { formatMinutes, todayIsoDate } from '@/lib/utils';

export function ParentReportsPage() {
  const { state, childSummaries } = useAppData();
  const [range, setRange] = useState<'7d' | 'monthly'>('7d');
  const today = todayIsoDate();
  const [detailDate, setDetailDate] = useState<string>(today);
  const [detailChildId, setDetailChildId] = useState<string>(childSummaries[0]?.member.id ?? '');

  const availableDates = useMemo(() => {
    const set = new Set<string>([
      today,
      ...state.taskInstances.map((t) => t.date),
      ...state.prayerLogs.map((p) => p.date),
      ...state.journals.map((j) => j.date),
      ...state.quranLogs.map((q) => q.date),
      ...state.screenSessions.map((s) => s.date),
      ...state.violations.map((v) => v.date),
      ...state.ledger.map((l) => l.createdAt),
    ]);
    return Array.from(set)
      .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
      .sort((a, b) => b.localeCompare(a));
  }, [today, state]);

  const thisWeekTasks = state.weeklyTrend.reduce((acc, w) => acc + w.tasksDone, 0);
  const thisWeekScreen = state.weeklyTrend.reduce((acc, w) => acc + w.screenMinutes, 0);
  const monthlyData = [
    { label: 'Minggu 1', tasksDone: 0, screenMinutes: 0 },
    { label: 'Minggu 2', tasksDone: 0, screenMinutes: 0 },
    { label: 'Minggu 3', tasksDone: 0, screenMinutes: 0 },
    { label: 'Minggu Ini', tasksDone: thisWeekTasks, screenMinutes: thisWeekScreen },
  ];

  const chartData =
    range === '7d'
      ? state.weeklyTrend.map((w) => ({ label: w.day, tasksDone: w.tasksDone, screenMinutes: w.screenMinutes }))
      : monthlyData;

  const activeChild = childSummaries.find((c) => c.member.id === detailChildId) ?? childSummaries[0];

  const detailMarkersByDate = useMemo(() => {
    if (!activeChild) return {};
    const cid = activeChild.member.id;
    const map: Record<string, CalendarDateMarkers> = {};
    const mark = (date: string, key: keyof CalendarDateMarkers) => {
      if (!date) return;
      map[date] = { ...(map[date] ?? {}), [key]: true };
    };
    state.taskInstances
      .filter((t) => t.memberId === cid && (t.status === 'approved' || t.status === 'pending'))
      .forEach((t) => mark(t.date, 'hasTask'));
    state.ledger.filter((l) => l.memberId === cid).forEach((l) => mark(l.createdAt, 'hasTask'));
    state.prayerLogs
      .filter((p) => p.memberId === cid && p.status !== 'belum')
      .forEach((p) => mark(p.date, 'hasIbadah'));
    state.quranLogs.filter((q) => q.memberId === cid).forEach((q) => mark(q.date, 'hasIbadah'));
    state.violations.filter((v) => v.memberId === cid).forEach((v) => mark(v.date, 'hasViolation'));
    return map;
  }, [activeChild, state.taskInstances, state.ledger, state.prayerLogs, state.quranLogs, state.violations]);

  const dailyDetail = useMemo(() => {
    if (!activeChild) return null;
    const cid = activeChild.member.id;
    const tasks = state.taskInstances.filter((t) => t.memberId === cid && t.date === detailDate);
    const tasksDone = tasks.filter((t) => t.status === 'approved').length;
    const prayers = state.prayerLogs.filter((p) => p.memberId === cid && p.date === detailDate && p.status !== 'belum');
    const jamaahCount = prayers.filter((p) => p.congregation).length;
    const habits = state.habits.filter((h) => h.memberId === cid);
    const habitsDone = habits.filter((h) => h.completedDates.includes(detailDate));
    const qurans = state.quranLogs.filter((q) => q.memberId === cid && q.date === detailDate);
    const journals = state.journals.filter((j) => j.memberId === cid && j.date === detailDate);
    const violations = state.violations.filter((v) => v.memberId === cid && v.date === detailDate);
    const screenMin = state.screenSessions
      .filter((s) => s.memberId === cid && s.date === detailDate)
      .reduce((acc, s) => acc + s.minutes, 0);
    const ledgerEntries = state.ledger.filter((l) => l.memberId === cid && l.createdAt === detailDate);
    const pointsIn = ledgerEntries.filter((l) => l.amount > 0).reduce((acc, l) => acc + l.amount, 0);
    const pointsOut = ledgerEntries.filter((l) => l.amount < 0).reduce((acc, l) => acc + Math.abs(l.amount), 0);

    return {
      tasks,
      tasksDone,
      prayers,
      jamaahCount,
      habitsTotal: habits.length,
      habitsDone,
      qurans,
      journals,
      violations,
      screenMin,
      pointsIn,
      pointsOut,
    };
  }, [activeChild, detailDate, state]);

  return (
    <ParentShell
      title={range === '7d' ? 'Laporan 7 Hari & Harian' : 'Laporan Bulanan & Harian'}
      subtitle="Evaluasi target kebiasaan, waktu layar, serta report detail setiap hari per anak"
      actions={
        <Tabs value={range} onValueChange={(v) => setRange(v as '7d' | 'monthly')}>
          <TabsList>
            <TabsTrigger value="7d">7 Hari</TabsTrigger>
            <TabsTrigger value="monthly">Bulanan</TabsTrigger>
          </TabsList>
        </Tabs>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="bento-card p-5">
            <h2 className="mb-1 text-base font-bold text-slate-900 dark:text-white">
              Menit Layar Hiburan ({range === '7d' ? '7 Hari Terakhir' : '4 Minggu Terakhir'})
            </h2>
            <p className="mb-4 text-xs text-slate-500">Target setelah 8 minggu: turun ≥ 20% dari rata-rata minggu baseline.</p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="screenGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0284c7" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="screenMinutes" name="Menit Layar" stroke="#0284c7" strokeWidth={2} fill="url(#screenGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bento-card p-5">
            <h2 className="mb-1 text-base font-bold text-slate-900 dark:text-white">
              Task Diselesaikan ({range === '7d' ? '7 Hari Terakhir' : '4 Minggu Terakhir'})
            </h2>
            <p className="mb-4 text-xs text-slate-500">Target konsistensi: ≥ 70% task terjadwal disetujui.</p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="tasksDone" name="Task Selesai" fill="#059669" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Report Detail Setiap Hari */}
        <div className="bento-card space-y-4 p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Calendar className="h-4 w-4 text-emerald-600" />
                Report Detail Setiap Hari
              </h2>
              <p className="text-xs text-slate-500">
                Pilih tanggal dan anak untuk melihat detail aktivitas harian secara utuh.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {childSummaries.length > 1 && (
                <select
                  value={activeChild?.member.id ?? ''}
                  onChange={(e) => setDetailChildId(e.target.value)}
                  className="min-h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium dark:border-slate-700 dark:bg-slate-950"
                >
                  {childSummaries.map((c) => (
                    <option key={c.member.id} value={c.member.id}>{c.member.name}</option>
                  ))}
                </select>
              )}
              <Badge variant="emerald">{detailDate}</Badge>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 p-3.5 dark:border-slate-800">
            <CalendarMonth
              selectedDate={detailDate}
              onSelectDate={setDetailDate}
              markersByDate={detailMarkersByDate}
            />
          </div>

          {dailyDetail && activeChild && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
                <div className="rounded-xl bg-emerald-50/80 p-3 dark:bg-emerald-500/10">
                  <p className="flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Task
                  </p>
                  <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                    {dailyDetail.tasksDone}/{dailyDetail.tasks.length}
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50/80 p-3 dark:bg-amber-500/10">
                  <p className="flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-300">
                    <MoonStar className="h-3.5 w-3.5" /> Sholat
                  </p>
                  <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                    {dailyDetail.prayers.length}/5 <span className="text-[11px] font-medium">({dailyDetail.jamaahCount}j)</span>
                  </p>
                </div>
                <div className="rounded-xl bg-sky-50/80 p-3 dark:bg-sky-500/10">
                  <p className="flex items-center gap-1 text-[11px] text-sky-700 dark:text-sky-300">
                    <ListChecks className="h-3.5 w-3.5" /> Habit
                  </p>
                  <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                    {dailyDetail.habitsDone.length}/{dailyDetail.habitsTotal}
                  </p>
                </div>
                <div className="rounded-xl bg-teal-50/80 p-3 dark:bg-teal-500/10">
                  <p className="flex items-center gap-1 text-[11px] text-teal-700 dark:text-teal-300">
                    <BookOpen className="h-3.5 w-3.5" /> Mengaji
                  </p>
                  <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                    {dailyDetail.qurans.length} sesi
                  </p>
                </div>
                <div className="rounded-xl bg-indigo-50/80 p-3 dark:bg-indigo-500/10">
                  <p className="flex items-center gap-1 text-[11px] text-indigo-700 dark:text-indigo-300">
                    <Clock className="h-3.5 w-3.5" /> Layar
                  </p>
                  <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                    {formatMinutes(dailyDetail.screenMin)}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
                  <p className="flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300">
                    <Trophy className="h-3.5 w-3.5" /> Poin Hari Ini
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-emerald-600">
                    +{dailyDetail.pointsIn} <span className="text-rose-500">-{dailyDetail.pointsOut}</span>
                  </p>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200/80 p-4 dark:border-slate-800">
                  <h3 className="mb-2.5 text-sm font-bold text-slate-900 dark:text-white">
                    Daftar Task ({detailDate})
                  </h3>
                  {dailyDetail.tasks.length === 0 ? (
                    <p className="text-xs text-slate-500">Tidak ada task tercatat pada tanggal ini.</p>
                  ) : (
                    <div className="space-y-2">
                      {dailyDetail.tasks.map((t) => (
                        <div key={t.id} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-900/60">
                          <span className="font-medium text-slate-800 dark:text-slate-100">{t.taskTitle}</span>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className="text-slate-500">+{t.points}</span>
                            <Badge variant={t.status === 'approved' ? 'emerald' : t.status === 'pending' ? 'amber' : t.status === 'rejected' ? 'rose' : 'slate'}>
                              {t.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-3 rounded-2xl border border-slate-200/80 p-4 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Jurnal, Mengaji &amp; Pelanggaran ({detailDate})
                  </h3>
                  {dailyDetail.qurans.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold uppercase text-slate-400">Mengaji</p>
                      {dailyDetail.qurans.map((q) => (
                        <p key={q.id} className="text-xs text-slate-700 dark:text-slate-200">
                          • {q.mode === 'quran' ? 'Al-Qur’an' : 'Iqra'} {q.volumeOrSurah} ({q.startPos}–{q.endPos}){q.signedBy ? ` · Paraf ${q.signedBy}` : ''}
                        </p>
                      ))}
                    </div>
                  )}
                  {dailyDetail.journals.length > 0 && (
                    <div className="space-y-1">
                      <p className="flex items-center gap-1 text-[11px] font-bold uppercase text-slate-400">
                        <BookHeart className="h-3 w-3" /> Jurnal Harian
                      </p>
                      {dailyDetail.journals.map((j) => (
                        <p key={j.id} className="text-xs text-slate-700 dark:text-slate-200">
                          • {j.activities} {j.rewardPoints ? `(+${j.rewardPoints} pts)` : ''}
                        </p>
                      ))}
                    </div>
                  )}
                  {dailyDetail.violations.length > 0 && (
                    <div className="space-y-1">
                      <p className="flex items-center gap-1 text-[11px] font-bold uppercase text-rose-500">
                        <AlertTriangle className="h-3 w-3" /> Pelanggaran
                      </p>
                      {dailyDetail.violations.map((v) => (
                        <p key={v.id} className="text-xs text-rose-600">
                          • {v.title} (-{v.xpPenalty} XP)
                        </p>
                      ))}
                    </div>
                  )}
                  {dailyDetail.qurans.length === 0 && dailyDetail.journals.length === 0 && dailyDetail.violations.length === 0 && (
                    <p className="text-xs text-slate-500">Belum ada catatan mengaji, jurnal, atau pelanggaran pada tanggal ini.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {childSummaries.map((c) => {
            const periodDays = range === '7d' ? 7 : 30;
            const cutoff = new Date();
            cutoff.setDate(cutoff.getDate() - (periodDays - 1));
            const cutoffIso = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;
            const periodTasks = state.taskInstances.filter((t) => t.memberId === c.member.id && t.date >= cutoffIso);
            const periodTasksDone = periodTasks.filter((t) => t.status === 'approved').length;
            const periodScreen = state.screenSessions
              .filter((s) => s.memberId === c.member.id && s.date >= cutoffIso)
              .reduce((acc, s) => acc + s.minutes, 0);

            return (
              <div key={c.member.id} className="bento-card space-y-3 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{c.member.name}</h3>
                    <RankBadgePill rank={c.rank} />
                  </div>
                  <Badge variant="emerald">{c.balance} poin</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-sm">
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                    <p className="text-xs text-slate-500">Streak Sholat</p>
                    <p className="font-bold text-amber-600">{c.prayerStreak} hari</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                    <p className="text-xs text-slate-500">Streak Planner</p>
                    <p className="font-bold text-sky-600">{c.plannerStreak} hari</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                    <p className="text-xs text-slate-500">{range === '7d' ? 'Task 7 Hari Ini' : 'Task 30 Hari Ini'}</p>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {periodTasksDone}/{periodTasks.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                    <p className="text-xs text-slate-500">{range === '7d' ? 'Layar 7 Hari' : 'Layar 30 Hari'}</p>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {formatMinutes(periodScreen)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ParentShell>
  );
}
