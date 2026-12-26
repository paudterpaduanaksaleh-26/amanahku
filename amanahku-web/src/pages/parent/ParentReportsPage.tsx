import { useState } from 'react';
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppData } from '@/lib/data/DataContext';
import { formatMinutes } from '@/lib/utils';

export function ParentReportsPage() {
  const { state, childSummaries } = useAppData();
  const [range, setRange] = useState<'7d' | 'monthly'>('7d');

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

  return (
    <ParentShell
      title={range === '7d' ? 'Laporan 7 Hari' : 'Laporan Bulanan'}
      subtitle="Evaluasi target kebiasaan & waktu layar dalam skala 7 hari atau bulanan"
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

        <div className="grid gap-4 md:grid-cols-2">
          {childSummaries.map((c) => {
            const multiplier = range === '7d' ? 1 : 4;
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
                    <p className="text-xs text-slate-500">{range === '7d' ? 'Task Minggu Ini' : 'Task Bulan Ini'}</p>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {c.tasksDoneToday * 6 * multiplier}/{c.tasksTotalToday * 7 * multiplier}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                    <p className="text-xs text-slate-500">{range === '7d' ? 'Layar Hari Ini' : 'Estimasi Layar Bulanan'}</p>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {formatMinutes(c.screenUsedMinutes * (range === '7d' ? 1 : 28))}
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
