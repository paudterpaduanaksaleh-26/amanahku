import {
  AlertTriangle,
  ArrowUpRight,
  BookHeart,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  CheckSquare,
  Flame,
  Gift,
  LayoutDashboard,
  ListChecks,
  MessageSquareHeart,
  MoonStar,
  Plus,
  Send,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ParentShell } from '@/components/layout/ParentShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MemberAvatar } from '@/components/ui/member-avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppData } from '@/lib/data/DataContext';
import type { PrayerName } from '@/lib/data/types';
import { cn, formatMinutes, todayIsoDate } from '@/lib/utils';

const PRAYER_ORDER: PrayerName[] = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'];

const QUICK_SERVICES = [
  { to: '/parent/tasks', label: 'Kelola Task', desc: 'Atur amanah harian', icon: CheckSquare, tone: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300' },
  { to: '/parent/habits', label: 'Habit Training', desc: 'Rutinitas & 5 waktu', icon: ListChecks, tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' },
  { to: '/parent/journal', label: 'Jurnal Harian', desc: 'Review & beri reward', icon: BookHeart, tone: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300' },
  { to: '/parent/ibadah', label: 'Ibadah & Sholat', desc: 'Jadwal & pengingat', icon: MoonStar, tone: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300' },
  { to: '/parent/quran', label: "Al-Qur'an Utsmani", desc: '114 surah & lafadz', icon: BookOpen, tone: 'bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300' },
  { to: '/parent/planners', label: 'Planner Anak', desc: 'Target & capaian', icon: CalendarClock, tone: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300' },
  { to: '/parent/rewards', label: 'Toko Hadiah', desc: 'ACC & penuhi hadiah', icon: Gift, tone: 'bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-300' },
  { to: '/parent/violations', label: 'Pelanggaran', desc: 'Catat & penalti XP', icon: AlertTriangle, tone: 'bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300' },
];

export function ParentDashboard() {
  const {
    state,
    currentUser,
    childSummaries,
    decideTask,
    decideRedemption,
    fulfillRedemption,
    decideRewardProposal,
    reviewScreenSession,
    decideScreenTimeRequest,
    addParentMemo,
    deleteParentMemo,
  } = useAppData();

  const [selectedChildId, setSelectedChildId] = useState<string>(childSummaries[0]?.member.id ?? '');
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [memoTargetId, setMemoTargetId] = useState<string>('all');
  const [memoText, setMemoText] = useState<string>('');

  const activeChild = childSummaries.find((c) => c.member.id === selectedChildId) ?? childSummaries[0];

  const pendingTasks = state.taskInstances.filter((t) => t.status === 'pending');
  const pendingRedemptions = state.redemptions.filter((r) => r.status === 'pending' || r.status === 'approved');
  const pendingProposals = state.rewardProposals.filter((p) => p.status === 'pending');
  const pendingJournals = state.journals.filter((j) => j.status === 'submitted');
  const reviewSessions = state.screenSessions.filter((s) => s.needsReview);
  const pendingScreenRequests = (state.screenTimeRequests ?? []).filter((r) => r.status === 'pending');

  const today = todayIsoDate();
  const activeChildHabits = activeChild
    ? state.habits.filter((h) => h.memberId === activeChild.member.id)
    : [];
  const activeChildHabitsDone = activeChildHabits.filter((h) => h.completedDates.includes(today)).length;

  return (
    <ParentShell
      title="Beranda"
      subtitle={`${state.family.city} · Masa Baseline s.d. ${state.family.baselineUntil}`}
      actions={
        <Button asChild size="sm" className="hidden sm:inline-flex">
          <Link to="/parent/tasks">
            <Plus className="h-4 w-4" />
            Task Baru
          </Link>
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Switcher PILIH ANANDA (seperti referensi mobile & desktop) */}
        {childSummaries.length > 0 && (
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                <Users className="h-3.5 w-3.5" />
                Pilih Ananda ({childSummaries.length})
              </p>
              <Link to="/parent/family" className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400">
                Kelola
              </Link>
            </div>
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {childSummaries.map((c) => {
                const selected = activeChild?.member.id === c.member.id;
                return (
                  <button
                    key={c.member.id}
                    type="button"
                    onClick={() => setSelectedChildId(c.member.id)}
                    className={cn(
                      'flex min-w-44 shrink-0 items-center gap-3 rounded-2xl border bg-white px-3.5 py-2.5 text-left transition dark:bg-slate-900',
                      selected
                        ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                        : 'border-slate-200/80 hover:border-slate-300 dark:border-slate-800',
                    )}
                  >
                    <MemberAvatar
                      name={c.member.name}
                      avatarColor={c.member.avatarColor}
                      avatarUrl={c.member.avatarUrl}
                      sizeClass="h-9 w-9 text-xs"
                      roundedClass="rounded-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1 truncate text-sm font-bold text-slate-900 dark:text-white">
                        {c.member.name}
                        {selected && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {c.rank.tier.name} {c.rank.division} · {c.balance} poin
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Hero Card (Tema mengikuti tingkatan Rank anak) */}
        {activeChild && (
          <section
            className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${activeChild.rank.tier.heroGradient} p-5 text-white shadow-lg shadow-slate-900/15 transition-all duration-500 md:p-6`}
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-12 right-20 h-32 w-32 rounded-full bg-white/5" />

            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <MemberAvatar
                  name={activeChild.member.name}
                  avatarColor="bg-white/20"
                  avatarUrl={activeChild.member.avatarUrl}
                  sizeClass="h-14 w-14 text-xl"
                  roundedClass="rounded-2xl"
                />
                <div>
                  <p className="text-xs font-medium text-emerald-100">
                    Assalamu&apos;alaikum, {currentUser?.name}
                  </p>
                  <h2 className="mt-0.5 text-xl font-extrabold tracking-tight md:text-2xl">
                    {activeChild.member.name}
                  </h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-xs">
                      {activeChild.rank.tier.name} {activeChild.rank.division} · {activeChild.rank.xp} XP
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-lime-300/20 px-2.5 py-0.5 text-xs font-semibold text-lime-100">
                      <Flame className="h-3 w-3" />
                      Streak Sholat {activeChild.prayerStreak}h
                    </span>
                  </div>
                </div>
              </div>

              <Button asChild size="sm" className="bg-amber-400 text-slate-950 hover:bg-amber-300">
                <Link to="/parent/family">
                  Kelola &amp; Rank
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>

            {/* Progress Bar menuju Rank berikutnya */}
            <div className="relative mt-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium text-emerald-50">
                <span>
                  Progres Menuju {activeChild.rank.nextTier ? activeChild.rank.nextTier.name : 'Rank Tertinggi'}
                </span>
                <span className="font-bold">{activeChild.rank.progressPercent}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-lime-300 transition-all"
                  style={{ width: `${activeChild.rank.progressPercent}%` }}
                />
              </div>
            </div>

            {/* 4 Metrik Sejajar di dalam Hero Card */}
            <div className="relative mt-5 grid grid-cols-4 gap-2 border-t border-white/15 pt-4 text-center">
              <div>
                <p className="text-[11px] text-emerald-100">Saldo Poin</p>
                <p className="mt-0.5 text-lg font-extrabold md:text-xl">{activeChild.balance}</p>
              </div>
              <div>
                <p className="text-[11px] text-emerald-100">Task</p>
                <p className="mt-0.5 text-lg font-extrabold md:text-xl">
                  {activeChild.tasksDoneToday}/{activeChild.tasksTotalToday}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-emerald-100">Sholat</p>
                <p className="mt-0.5 text-lg font-extrabold md:text-xl">{activeChild.prayerDoneToday}/5</p>
              </div>
              <div>
                <p className="text-[11px] text-emerald-100">Habit</p>
                <p className="mt-0.5 text-lg font-extrabold md:text-xl">
                  {activeChildHabitsDone}/{activeChildHabits.length}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Layanan Cepat Grid (4 kotak di mobile, 8 kartu 2x4 di desktop) */}
        <section className="space-y-2.5">
          <p className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Layanan Cepat
          </p>
          <div className="grid grid-cols-4 gap-2.5 lg:hidden">
            {QUICK_SERVICES.slice(0, 4).map((srv) => {
              const Icon = srv.icon;
              return (
                <Link
                  key={srv.to}
                  to={srv.to}
                  className="bento-card flex flex-col items-center justify-center gap-1.5 p-3 text-center hover:border-emerald-300"
                >
                  <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', srv.tone)}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="line-clamp-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    {srv.label.replace('Kelola ', '').replace(' Training', '').replace(' Harian', '').replace(' & Sholat', '')}
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="hidden gap-3 lg:grid lg:grid-cols-4">
            {QUICK_SERVICES.map((srv) => {
              const Icon = srv.icon;
              return (
                <Link
                  key={srv.to}
                  to={srv.to}
                  className="bento-card flex items-center gap-3 p-3.5 transition hover:border-emerald-400 hover:shadow-sm"
                >
                  <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', srv.tone)}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{srv.label}</p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">{srv.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 3 Bento Summary Cards */}
        {activeChild && (
          <section className="grid gap-3 md:grid-cols-3">
            <div className="bento-card flex flex-col justify-between p-4">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Sholat Hari Ini</p>
                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  {activeChild.prayerDoneToday} dari 5 Waktu
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  {PRAYER_ORDER.map((p) => {
                    const st = activeChild.prayerStatuses[p];
                    const dot =
                      st === 'sudah'
                        ? 'bg-emerald-500'
                        : st === 'qadha'
                          ? 'bg-amber-500'
                          : st === 'berhalangan'
                            ? 'bg-sky-400'
                            : 'bg-slate-200 dark:bg-slate-700';
                    return <span key={p} title={`${p}: ${st}`} className={cn('h-3 w-3 rounded-full', dot)} />;
                  })}
                </div>
              </div>
              <Link to="/parent/ibadah" className="mt-3 flex items-center justify-between text-xs font-semibold text-emerald-600 hover:underline">
                <span>Lihat Jadwal Sholat</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="bento-card flex flex-col justify-between p-4">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Mengaji Terakhir</p>
                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{activeChild.lastQuran}</p>
                <p className="mt-1 text-xs text-slate-500">
                  Layar hari ini: {formatMinutes(activeChild.screenUsedMinutes)}
                </p>
              </div>
              <Link to="/parent/quran" className="mt-3 flex items-center justify-between text-xs font-semibold text-emerald-600 hover:underline">
                <span>Buka Al-Qur&apos;an Utsmani</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="bento-card flex flex-col justify-between p-4">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Status Terkini</p>
                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  {pendingTasks.length + pendingRedemptions.length + pendingProposals.length + pendingJournals.length} Perlu ACC
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {pendingTasks.length} task · {pendingProposals.length + pendingRedemptions.length} hadiah · {pendingJournals.length} jurnal
                </p>
              </div>
              <Link to="/parent/reports" className="mt-3 flex items-center justify-between text-xs font-semibold text-emerald-600 hover:underline">
                <span>Lihat Laporan Lengkap</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        )}

        {/* Main Bento Grid: Antrean 1-Ketukan + Tren 7 Hari */}
        <section className="grid gap-4 lg:grid-cols-12">
          <div className="bento-card min-w-0 overflow-hidden p-4 md:p-5 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Antrean Persetujuan 1-Ketukan</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Verifikasi cepat task, hadiah, jurnal harian, dan sesi layar.
                </p>
              </div>
              <Badge variant="emerald">Live</Badge>
            </div>

            <Tabs defaultValue="tasks">
              <TabsList className="w-full justify-start overflow-x-auto">
                <TabsTrigger value="tasks">Task ({pendingTasks.length})</TabsTrigger>
                <TabsTrigger value="rewards">Hadiah ({pendingRedemptions.length + pendingProposals.length})</TabsTrigger>
                <TabsTrigger value="journals">Jurnal ({pendingJournals.length})</TabsTrigger>
                <TabsTrigger value="screen">Sesi Layar ({reviewSessions.length + pendingScreenRequests.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="tasks" className="space-y-2.5">
                {pendingTasks.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500 dark:bg-slate-800/40">
                    Semua task sudah diverifikasi. Kerja bagus!
                  </p>
                ) : (
                  pendingTasks.map((item) => (
                    <div key={item.id} className="rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{item.taskTitle}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {item.memberName} ·{' '}
                            <span className="font-medium text-emerald-600 dark:text-emerald-400">+{item.points} poin</span>
                            {item.submittedAt ? ` · ${item.submittedAt}` : ''}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Input
                            placeholder="Catatan tolak"
                            value={rejectReasons[item.id] ?? ''}
                            onChange={(e) => setRejectReasons({ ...rejectReasons, [item.id]: e.target.value })}
                            className="h-9 w-36 text-xs"
                          />
                          <Button size="sm" variant="emerald" onClick={() => decideTask(item.id, 'approved')}>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Setujui
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => decideTask(item.id, 'rejected', rejectReasons[item.id])}>
                            <XCircle className="h-3.5 w-3.5" />
                            Tolak
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="rewards" className="space-y-2.5">
                {pendingRedemptions.length === 0 && pendingProposals.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500 dark:bg-slate-800/40">
                    Tidak ada permintaan tukar atau request hadiah saat ini.
                  </p>
                ) : (
                  <>
                    {pendingProposals.map((p) => (
                      <div key={p.id} className="flex flex-col gap-3 rounded-xl border border-sky-200 bg-sky-50/40 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-sky-500/30 dark:bg-sky-500/5">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">Request: {p.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Usulan {p.memberName} · {p.category} · Harga default 100 poin
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" variant="emerald" onClick={() => decideRewardProposal(p.id, 'approved', 100)}>
                            ACC (100 pts)
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => decideRewardProposal(p.id, 'rejected')}>
                            Tolak
                          </Button>
                        </div>
                      </div>
                    ))}
                    {pendingRedemptions.map((r) => (
                      <div key={r.id} className="flex flex-col gap-3 rounded-xl border border-slate-200/80 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{r.rewardTitle}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {r.memberName} · {r.costSnapshot} poin · Status: <span className="font-medium capitalize">{r.status}</span>
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {r.status === 'pending' ? (
                            <>
                              <Button size="sm" variant="emerald" onClick={() => decideRedemption(r.id, 'approved')}>Setujui</Button>
                              <Button size="sm" variant="destructive" onClick={() => decideRedemption(r.id, 'rejected')}>Tolak &amp; Refund</Button>
                            </>
                          ) : (
                            <Button size="sm" onClick={() => fulfillRedemption(r.id)}>Tandai Terpenuhi</Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </TabsContent>

              <TabsContent value="journals" className="space-y-2.5">
                {pendingJournals.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500 dark:bg-slate-800/40">
                    Semua jurnal harian anak sudah direview.
                  </p>
                ) : (
                  pendingJournals.map((j) => (
                    <div key={j.id} className="flex flex-col gap-3 rounded-xl border border-slate-200/80 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-white">{j.memberName} · Jurnal {j.date}</p>
                        <p className="line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{j.schoolLearnings}</p>
                      </div>
                      <Button asChild size="sm" variant="emerald" className="shrink-0">
                        <Link to="/parent/journal">Review &amp; Beri Poin</Link>
                      </Button>
                    </div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="screen" className="space-y-2.5">
                {pendingScreenRequests.map((req) => (
                  <div key={req.id} className="flex flex-col gap-3 rounded-xl border border-sky-200 bg-sky-50/40 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-sky-500/30 dark:bg-sky-500/5">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        Request Tambah Waktu: {req.memberName} (+{req.requestedMinutes} menit)
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {req.createdAt} · &ldquo;{req.reason}&rdquo;
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="emerald" onClick={() => decideScreenTimeRequest(req.id, 'approved')}>
                        ACC (+{req.requestedMinutes}m)
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => decideScreenTimeRequest(req.id, 'rejected')}>
                        Tolak
                      </Button>
                    </div>
                  </div>
                ))}
                {reviewSessions.length === 0 && pendingScreenRequests.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500 dark:bg-slate-800/40">
                    Tidak ada sesi layar atau request tambah waktu yang perlu ditinjau.
                  </p>
                ) : (
                  reviewSessions.map((ss) => (
                    <div key={ss.id} className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-amber-500/30 dark:bg-amber-500/5">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {ss.memberName} · {formatMinutes(ss.minutes)}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {ss.date} ({ss.startedAt}–{ss.endedAt ?? 'aktif'}) · Otomatis berhenti melewati 23:59
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="emerald" onClick={() => reviewScreenSession(ss.id, 'accept')}>Terima</Button>
                        <Button size="sm" variant="destructive" onClick={() => reviewScreenSession(ss.id, 'delete')}>Hapus</Button>
                      </div>
                    </div>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </div>

          <div className="bento-card min-w-0 overflow-hidden p-4 md:p-5 lg:col-span-5">
            <div className="mb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Tren 7 Hari</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Task selesai vs menit layar hiburan</p>
            </div>
            <div className="h-60 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={state.weeklyTrend} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                  <Bar dataKey="tasksDone" name="Task Selesai" fill="#059669" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="screenMinutes" name="Menit Layar" fill="#0284c7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Pesan / Memo Orangtua ke Anak */}
        <section className="bento-card p-4 md:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <MessageSquareHeart className="h-4 w-4 text-rose-500" />
                Kirim Pesan / Memo untuk Anak
              </h2>
              <p className="text-xs text-slate-500">
                Memo terbaru langsung tampil di beranda HP anak di atas tombol lapor tugas.
              </p>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!memoText.trim()) return;
              addParentMemo(memoTargetId, memoText);
              setMemoText('');
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <select
              value={memoTargetId}
              onChange={(e) => setMemoTargetId(e.target.value)}
              className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="all">Semua Anak</option>
              {childSummaries.map((c) => (
                <option key={c.member.id} value={c.member.id}>{c.member.name}</option>
              ))}
            </select>
            <Input
              placeholder="Tulis pesan semangat, pengingat sholat, atau pujian..."
              value={memoText}
              onChange={(e) => setMemoText(e.target.value)}
              className="flex-1"
              required
            />
            <Button type="submit" variant="emerald" className="shrink-0">
              <Send className="h-3.5 w-3.5" />
              Kirim Memo
            </Button>
          </form>

          {(state.parentMemos ?? []).length > 0 && (
            <div className="mt-3 space-y-2">
              {(state.parentMemos ?? []).slice(0, 3).map((memo) => (
                <div
                  key={memo.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800 dark:text-slate-100">
                      &ldquo;{memo.message}&rdquo;
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Untuk:{' '}
                      {memo.memberId === 'all'
                        ? 'Semua Anak'
                        : (state.members.find((m) => m.id === memo.memberId)?.name ?? 'Anak')}{' '}
                      · {memo.authorName} · {memo.createdAt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteParentMemo(memo.id)}
                    title="Hapus memo"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </ParentShell>
  );
}
