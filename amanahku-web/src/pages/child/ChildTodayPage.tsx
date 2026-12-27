import {
  BookHeart,
  BookOpen,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  FileSignature,
  History,
  ListChecks,
  Lock,
  MoonStar,
  Play,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Square,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChildShell } from '@/components/layout/ChildShell';
import { RankBreakdownGrid, RankEmblem } from '@/components/rank/RankBadge';
import { formatCountdown } from '@/components/screen/ScreenLockOverlay';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useAppData } from '@/lib/data/DataContext';
import { formatMinutes, todayIsoDate } from '@/lib/utils';

export function ChildTodayPage() {
  const {
    state,
    currentUser,
    childSummaries,
    submitTask,
    revertTaskToTodo,
    submitManualChildTask,
    startScreenTimer,
    stopScreenTimer,
    requestExtraScreenTime,
  } = useAppData();

  const today = todayIsoDate();
  const me = currentUser ?? state.members.find((m) => m.role === 'child')!;
  const summary = childSummaries.find((c) => c.member.id === me.id);
  const myTasks = state.taskInstances.filter((t) => t.memberId === me.id && t.date === today);
  const pastTasksCount = state.taskInstances.filter((t) => t.memberId === me.id && t.date < today).length;
  const activeSession = state.screenSessions.find((s) => s.memberId === me.id && !s.endedAt);

  const [manualOpen, setManualOpen] = useState(false);
  const [manualTitle, setManualTitle] = useState('');
  const [manualPoints, setManualPoints] = useState(10);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [extraOpen, setExtraOpen] = useState(false);
  const [extraMinutes, setExtraMinutes] = useState(15);
  const [extraReason, setExtraReason] = useState('');

  useEffect(() => {
    if (!activeSession) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeSession]);

  const quotaMinutes = summary?.screenQuotaMinutes ?? state.screenQuotaMinutes ?? 60;
  const completedUsedMinutes = summary?.screenUsedMinutes ?? 0;
  const activeElapsedSeconds = activeSession?.startedAtMs
    ? Math.max(0, Math.floor((nowMs - activeSession.startedAtMs) / 1000))
    : 0;
  const remainingSeconds = Math.max(0, quotaMinutes * 60 - (completedUsedMinutes * 60 + activeElapsedSeconds));
  const isQuotaExhausted = remainingSeconds <= 0;

  const done = myTasks.filter((t) => t.status === 'approved').length;
  const pct = myTasks.length > 0 ? Math.round((done / myTasks.length) * 100) : 0;
  const rank = summary?.rank;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim()) return;
    submitManualChildTask(me.id, manualTitle, manualPoints);
    setManualTitle('');
    setManualPoints(10);
    setManualOpen(false);
  };

  return (
    <ChildShell title="Beranda Ananda">
      <div className="space-y-5">
        {/* Hero Card (Tema berubah otomatis sesuai tingkatan Rank) */}
        <section
          className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${rank?.tier.heroGradient ?? 'from-emerald-600 via-emerald-700 to-teal-800'} p-4 text-white shadow-lg shadow-slate-900/15 transition-all duration-500 md:p-5`}
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="relative space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-emerald-100">
                Assalamu&apos;alaikum, <strong className="text-white">{me.name}</strong>
              </span>
              {rank && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm">
                  <Sparkles className="h-3 w-3 text-lime-300" />
                  {rank.xp} XP
                </span>
              )}
            </div>

            {rank && (
              <>
                <div className="flex items-center gap-3.5">
                  <RankEmblem rank={rank} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-lg font-extrabold tracking-tight text-white">
                        {rank.tier.name} {rank.division}
                      </h2>
                      <span className="rounded-full bg-emerald-950/35 px-2 py-0.5 text-[10px] font-semibold text-emerald-100">
                        Tier AmanahKu
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-emerald-100/90">
                      {rank.nextTier
                        ? `Butuh ${rank.xpToNext} XP lagi menuju ${rank.nextTier.name}`
                        : 'Peringkat tertinggi tercapai! Pertahankan istiqomahmu.'}
                    </p>
                  </div>
                </div>

                {/* Lime Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-medium text-emerald-100">
                    <span>Progres ke {rank.nextTier ? rank.nextTier.name : 'Maksimal'}</span>
                    <span className="font-bold text-lime-300">{rank.progressPercent}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-lime-300 to-yellow-300 transition-all duration-500"
                      style={{ width: `${Math.max(4, rank.progressPercent)}%` }}
                    />
                  </div>
                </div>
              </>
            )}

            {/* 4 Inline Metrics */}
            <div className="grid grid-cols-4 gap-2 border-t border-white/15 pt-3 text-center">
              <div>
                <p className="text-[11px] text-emerald-100/80">Poin</p>
                <p className="mt-0.5 text-base font-extrabold text-white">{summary?.balance ?? 0}</p>
              </div>
              <div>
                <p className="text-[11px] text-emerald-100/80">Sholat</p>
                <p className="mt-0.5 text-base font-extrabold text-white">{summary?.prayerStreak ?? 0}h</p>
              </div>
              <div>
                <p className="text-[11px] text-emerald-100/80">Planner</p>
                <p className="mt-0.5 text-base font-extrabold text-white">{summary?.plannerStreak ?? 0}h</p>
              </div>
              <div>
                <p className="text-[11px] text-emerald-100/80">Habit</p>
                <p className="mt-0.5 text-base font-extrabold text-white">{rank?.breakdown.habitStarsCount ?? 0}★</p>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Services (Pastel Grid di Bagian Atas) */}
        <section className="space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Layanan Cepat
          </p>
          <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
            <Link
              to="/child/habits"
              className="bento-card flex flex-col items-center justify-center gap-1.5 px-2 py-3 text-center transition hover:border-emerald-300"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                <ListChecks className="h-5 w-5" />
              </span>
              <span className="whitespace-nowrap text-[11px] font-semibold text-slate-800 sm:text-xs dark:text-slate-100">Habit</span>
            </Link>
            <Link
              to="/child/ibadah"
              className="bento-card flex flex-col items-center justify-center gap-1.5 px-2 py-3 text-center transition hover:border-sky-300"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
                <MoonStar className="h-5 w-5" />
              </span>
              <span className="whitespace-nowrap text-[11px] font-semibold text-slate-800 sm:text-xs dark:text-slate-100">Ibadah</span>
            </Link>
            <Link
              to="/child/quran"
              className="bento-card flex flex-col items-center justify-center gap-1.5 px-2 py-3 text-center transition hover:border-teal-300"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
                <BookOpen className="h-5 w-5" />
              </span>
              <span className="whitespace-nowrap text-[11px] font-semibold text-slate-800 sm:text-xs dark:text-slate-100">Al-Qur&apos;an</span>
            </Link>
            <Link
              to="/child/journal"
              className="bento-card flex flex-col items-center justify-center gap-1.5 px-2 py-3 text-center transition hover:border-amber-300"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                <BookHeart className="h-5 w-5" />
              </span>
              <span className="whitespace-nowrap text-[11px] font-semibold text-slate-800 sm:text-xs dark:text-slate-100">Jurnal</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-2.5">
            <Link
              to="/child/planner"
              className="bento-card flex items-center justify-between gap-2.5 px-3.5 py-2.5 transition hover:border-indigo-300 sm:p-3"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                  <CalendarClock className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Planner Harian</p>
                  <p className="text-[11px] text-slate-500">Jadwal &amp; target hari ini</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 sm:hidden" />
            </Link>
            <Link
              to="/child/history"
              className="bento-card flex items-center justify-between gap-2.5 px-3.5 py-2.5 transition hover:border-emerald-300 sm:p-3"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <History className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Riwayat Poin</p>
                  <p className="text-[11px] text-slate-500">{summary?.balance ?? 0} poin · riwayat harian</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 sm:hidden" />
            </Link>
            <Link
              to="/child/agreements"
              className="bento-card flex items-center justify-between gap-2.5 px-3.5 py-2.5 transition hover:border-purple-300 sm:p-3"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400">
                  <FileSignature className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Kesepakatan Keluarga</p>
                  <p className="text-[11px] text-slate-500">
                    {state.agreement.signedMemberIds.includes(me.id) ? 'Sudah tanda tangan' : 'Perlu paraf kamu'}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 sm:hidden" />
            </Link>
          </div>
        </section>

        {/* Expandable XP Breakdown */}
        {rank && (
          <div className="bento-card p-3.5">
            <button
              type="button"
              onClick={() => setShowBreakdown((v) => !v)}
              className="flex w-full items-center justify-between text-left"
            >
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">Rincian Sumber XP &amp; Rank</p>
                <p className="text-[11px] text-slate-500">
                  Akumulasi poin, task, habit, sholat, ngaji, jurnal, planner &amp; pelanggaran
                </p>
              </div>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {showBreakdown ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </span>
            </button>
            {showBreakdown && (
              <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                <RankBreakdownGrid rank={rank} />
              </div>
            )}
          </div>
        )}

        {/* Screen Timer Card */}
        <div className="bento-card space-y-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Timer Waktu Layar</h2>
              <p className="text-xs text-slate-500">
                Terpakai: {formatMinutes(completedUsedMinutes)} / Batas: {formatMinutes(quotaMinutes)}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {activeSession && (
                <Badge variant={remainingSeconds <= 300 ? 'rose' : 'emerald'}>
                  <Clock className="h-3 w-3" />
                  {formatCountdown(remainingSeconds)}
                </Badge>
              )}
              <Badge variant={activeSession ? 'amber' : isQuotaExhausted ? 'rose' : 'slate'}>
                {activeSession ? `Aktif ${activeSession.startedAt}` : isQuotaExhausted ? 'Kuota Habis' : 'Berhenti'}
              </Badge>
            </div>
          </div>

          {activeSession ? (
            <Button variant="destructive" size="lg" className="w-full" onClick={() => stopScreenTimer(me.id)}>
              <Square className="h-4 w-4" />
              Selesai Main
            </Button>
          ) : isQuotaExhausted ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                <Lock className="h-4 w-4 shrink-0" />
                <span>Waktu layar hari ini sudah habis ({quotaMinutes} menit).</span>
              </div>
              <Button size="lg" variant="outline" className="w-full" onClick={() => setExtraOpen(true)}>
                <Plus className="h-4 w-4" />
                Request Tambah Waktu ke Ortu
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button size="lg" className="flex-1" onClick={() => startScreenTimer(me.id)}>
                <Play className="h-4 w-4" />
                Mulai Main
              </Button>
              <Button size="lg" variant="outline" onClick={() => setExtraOpen(true)} title="Minta tambahan waktu ke orangtua">
                <Plus className="h-4 w-4" />
                Tambah
              </Button>
            </div>
          )}
        </div>

        {/* Tasks List + Eksekusi Manual */}
        <div className="bento-card p-4">
          <div className="mb-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Amanah Hari Ini</h2>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-emerald-600">{done}/{myTasks.length} selesai</span>
                  {pastTasksCount > 0 && (
                    <Link to="/child/history" className="text-slate-500 underline-offset-2 hover:text-emerald-600 hover:underline">
                      · {pastTasksCount} riwayat kemarin
                    </Link>
                  )}
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => setManualOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                Lapor Tugas Manual
              </Button>
            </div>
            <Progress value={pct} barClassName="bg-emerald-600" />
          </div>

          <div className="space-y-2.5">
            {myTasks.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.taskTitle}</p>
                  <p className="text-xs text-slate-500">+{t.points} poin · {t.status}</p>
                  {t.rejectionReason && (
                    <p className="mt-0.5 text-xs text-rose-600">Catatan ortu: {t.rejectionReason}</p>
                  )}
                </div>
                {t.status === 'todo' || t.status === 'rejected' ? (
                  <Button size="sm" variant="emerald" onClick={() => submitTask(t.id)}>
                    {t.status === 'rejected' ? 'Kirim Ulang' : 'Selesai'}
                  </Button>
                ) : t.status === 'pending' ? (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge variant="amber">Menunggu</Badge>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-slate-500"
                      onClick={() => revertTaskToTodo(t.id)}
                      title="Batalkan pengiriman"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : (
                  <Badge variant="emerald">Mantap!</Badge>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Lapor Tugas Manual */}
      <Dialog open={manualOpen} onOpenChange={setManualOpen}>
        <DialogContent>
          <DialogTitle>Lapor Tugas yang Sudah Dilakukan</DialogTitle>
          <DialogDescription>
            Jika kamu mengerjakan kebaikan atau tugas di luar daftar utama, laporkan di sini untuk dicek orangtua.
          </DialogDescription>
          <form onSubmit={handleManualSubmit} className="mt-4 space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Tugas yang Sudah Dilakukan</label>
              <Input
                placeholder="Contoh: Membantu mencuci piring / melipat baju"
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Usulan Poin</label>
              <Input
                type="number"
                min={1}
                max={100}
                value={manualPoints}
                onChange={(e) => setManualPoints(Number(e.target.value))}
                required
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setManualOpen(false)}>Batal</Button>
              <Button type="submit" variant="emerald">
                <Send className="h-3.5 w-3.5" />
                Kirim ke Ortu
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Request Tambah Waktu Layar */}
      <Dialog open={extraOpen} onOpenChange={setExtraOpen}>
        <DialogContent>
          <DialogTitle>Request Tambah Waktu Layar</DialogTitle>
          <DialogDescription>
            Ajukan tambahan waktu layar hari ini kepada Orangtua.
          </DialogDescription>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              requestExtraScreenTime(me.id, extraMinutes, extraReason);
              setExtraReason('');
              setExtraOpen(false);
            }}
            className="mt-4 space-y-3"
          >
            <div className="flex gap-1.5">
              {[15, 30, 45].map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => setExtraMinutes(min)}
                  className={`flex-1 rounded-xl border py-2 text-xs font-bold transition ${
                    extraMinutes === min
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  +{min} menit
                </button>
              ))}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Alasan</label>
              <Input
                placeholder="Contoh: Mau menonton video belajar 15 menit"
                value={extraReason}
                onChange={(e) => setExtraReason(e.target.value)}
                required
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setExtraOpen(false)}>Batal</Button>
              <Button type="submit" variant="emerald">
                <Send className="h-3.5 w-3.5" />
                Kirim Request
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </ChildShell>
  );
}
