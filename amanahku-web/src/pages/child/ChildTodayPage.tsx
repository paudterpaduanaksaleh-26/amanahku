import {
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Clock,
  FileSignature,
  History,
  Lock,
  MessageSquareHeart,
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
  const openCount = myTasks.filter((t) => t.status === 'todo' || t.status === 'rejected').length;
  const pct = myTasks.length > 0 ? Math.round((done / myTasks.length) * 100) : 0;
  const rank = summary?.rank;

  const heroGradient = rank?.tier.heroGradient ?? 'from-emerald-600 via-emerald-700 to-teal-900';
  const myMemos = (state.parentMemos ?? []).filter((m) => m.memberId === 'all' || m.memberId === me.id);
  const latestMemo = myMemos[0];

  // Circular progress ring math for the scalloped widget
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim()) return;
    submitManualChildTask(me.id, manualTitle, manualPoints);
    setManualTitle('');
    setManualPoints(10);
    setManualOpen(false);
  };

  return (
    <ChildShell title={`Halo, ${me.name}`} heroGradient={heroGradient}>
      <div className="space-y-5">
        {/* Top Hero Headline (Referensi: centered monospace / display greeting) */}
        <section className="pt-1 text-center">
          <Sparkles className="mx-auto mb-1.5 h-5 w-5 text-amber-200" />
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white/95 sm:text-sm">
            {openCount > 0
              ? `Semangat! Ada ${openCount} amanah menunggumu hari ini`
              : myTasks.length > 0
                ? 'Mantap! Semua amanah hari ini sudah tuntas'
                : 'Siap menebar kebaikan hari ini'}
          </p>
        </section>

        {/* Featured Warm Cream Card (Rank & Progres Utama) */}
        {rank && (
          <section className="rounded-3xl bg-[#FFF9ED] p-4 text-slate-900 shadow-xl shadow-black/15 sm:p-5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                Rank AmanahKu
              </span>
              <span className="text-xs font-bold text-slate-500">{rank.xp} XP</span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <RankEmblem rank={rank} size="md" />
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-extrabold tracking-tight text-slate-900">
                    {rank.tier.name} {rank.division}
                  </h2>
                  <p className="truncate text-xs text-slate-500">
                    {rank.nextTier
                      ? `Butuh ${rank.xpToNext} XP lagi ke ${rank.nextTier.name}`
                      : 'Peringkat tertinggi tercapai!'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBreakdown((v) => !v)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-950 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-900"
              >
                XP
                {showBreakdown ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>
            </div>

            <div className="mt-3 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                <span>Progres ke {rank.nextTier ? rank.nextTier.name : 'Maksimal'}</span>
                <span className="text-slate-900">{rank.progressPercent}%</span>
              </div>
              <Progress value={rank.progressPercent} barClassName={`bg-gradient-to-r ${rank.tier.gradient}`} />
            </div>

            {showBreakdown && (
              <div className="mt-3 border-t border-amber-200/70 pt-3">
                <RankBreakdownGrid rank={rank} />
              </div>
            )}
          </section>
        )}

        {/* 2 Organic Bento Widgets: Scalloped Progress Ring + Amber Points Card */}
        <section className="grid grid-cols-2 gap-3 sm:gap-4">
          {/* Widget Kiri: Scalloped Circle Progress */}
          <div className="relative flex aspect-square items-center justify-center">
            <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-lg" aria-hidden="true">
              <path
                d="M60 4 C66 4 69 9 74 10 C80 11 84 8 89 11 C94 14 95 20 99 23 C104 26 109 25 112 30 C115 35 113 40 115 46 C117 51 120 54 119 60 C119 66 115 69 114 75 C113 80 116 85 112 90 C109 95 103 95 99 99 C95 103 95 109 90 112 C85 115 80 112 74 114 C69 115 66 119 60 119 C54 119 51 115 46 114 C40 112 35 115 30 112 C25 109 25 103 21 99 C17 95 11 95 8 90 C4 85 7 80 6 75 C5 69 1 66 1 60 C1 54 5 51 6 46 C7 40 4 35 8 30 C11 25 17 26 21 23 C25 20 26 14 30 11 C35 8 40 11 46 10 C51 9 54 4 60 4 Z"
                className="fill-white/20 stroke-white/25"
                strokeWidth="1"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="6"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#FFF9ED"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 60 60)"
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
              <span className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{pct}%</span>
              <span className="mt-0.5 text-[11px] font-medium text-white/90">Amanah</span>
              <span className="text-[10px] text-white/75">{done}/{myTasks.length} selesai</span>
            </div>
          </div>

          {/* Widget Kanan: Organic Amber Card (Saldo Poin & Ibadah) */}
          <Link
            to="/child/history"
            className="group relative flex aspect-square flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-amber-400 via-amber-400 to-orange-500 p-4 text-slate-950 shadow-xl shadow-black/15 transition hover:scale-[1.01]"
          >
            <div className="flex justify-center">
              <span className="rounded-full bg-white/35 px-2.5 py-0.5 text-[10px] font-bold text-slate-900">
                Saldo &amp; Streak
              </span>
            </div>
            <div className="text-center">
              <p className="text-2xl font-extrabold tracking-tight sm:text-3xl">+{summary?.balance ?? 0}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-900/80">
                Poin · Sholat {summary?.prayerStreak ?? 0}h · {rank?.breakdown.habitStarsCount ?? 0}★
              </p>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white/60 text-[10px] font-bold text-slate-900">
                {summary?.plannerStreak ?? 0}h
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF9ED] text-slate-900 shadow-sm transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        </section>

        {/* Card Pesan / Memo dari Orangtua (di atas Lapor Tugas) */}
        <section className="rounded-3xl bg-[#FFF9ED] p-4 text-slate-900 shadow-lg shadow-black/15">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
              <MessageSquareHeart className="h-3.5 w-3.5" />
              Pesan dari Orangtua
            </span>
            {latestMemo && (
              <span className="text-[11px] font-medium text-slate-500">
                {latestMemo.authorName} · {latestMemo.createdAt}
              </span>
            )}
          </div>
          <p className="text-sm font-semibold leading-relaxed text-slate-800">
            {latestMemo
              ? `"${latestMemo.message}"`
              : 'Semangat hari ini ya nak! Jaga sholat dan tebarkan kebaikan.'}
          </p>
        </section>

        {/* Quick Input Pill Bar (Lapor Tugas / Kebaikan Manual) */}
        <button
          type="button"
          onClick={() => setManualOpen(true)}
          className="flex w-full items-center justify-between gap-3 rounded-full bg-[#FFF9ED] py-2 pl-4 pr-2 text-left shadow-lg shadow-black/10 transition hover:bg-white"
        >
          <span className="truncate font-mono text-xs font-semibold tracking-wider text-slate-500">
            LAPOR TUGAS ATAU KEBAIKAN HARI INI...
          </span>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white shadow-sm">
            <Plus className="h-4 w-4" />
          </span>
        </button>

        {/* Quick Access Cards (Al-Qur'an, Planner, Kalender Riwayat, Kesepakatan) */}
        <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Link
            to="/child/quran"
            className="flex items-center gap-2.5 rounded-2xl bg-white/15 p-3 text-white backdrop-blur-md transition hover:bg-white/25"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
              <BookOpen className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold">Al-Qur&apos;an</p>
              <p className="truncate text-[10px] text-white/80">Utsmani &amp; lafadz</p>
            </div>
          </Link>
          <Link
            to="/child/planner"
            className="flex items-center gap-2.5 rounded-2xl bg-white/15 p-3 text-white backdrop-blur-md transition hover:bg-white/25"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
              <CalendarClock className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold">Planner</p>
              <p className="truncate text-[10px] text-white/80">Jadwal harian</p>
            </div>
          </Link>
          <Link
            to="/child/history"
            className="flex items-center gap-2.5 rounded-2xl bg-white/15 p-3 text-white backdrop-blur-md transition hover:bg-white/25"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
              <History className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold">Kalender</p>
              <p className="truncate text-[10px] text-white/80">Rekapan harian</p>
            </div>
          </Link>
          <Link
            to="/child/agreements"
            className="flex items-center gap-2.5 rounded-2xl bg-white/15 p-3 text-white backdrop-blur-md transition hover:bg-white/25"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
              <FileSignature className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold">Kesepakatan</p>
              <p className="truncate text-[10px] text-white/80">
                {state.agreement.signedMemberIds.includes(me.id) ? 'Sudah paraf' : 'Perlu paraf'}
              </p>
            </div>
          </Link>
        </section>

        {/* Screen Timer Card */}
        <section className="rounded-3xl bg-[#FFF9ED] p-4 text-slate-900 shadow-lg shadow-black/10">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Timer Waktu Layar</h2>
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
                {activeSession ? `Aktif ${activeSession.startedAt}` : isQuotaExhausted ? 'Habis' : 'Berhenti'}
              </Badge>
            </div>
          </div>

          {activeSession ? (
            <Button variant="destructive" size="lg" className="w-full rounded-2xl" onClick={() => stopScreenTimer(me.id)}>
              <Square className="h-4 w-4" />
              Selesai Main
            </Button>
          ) : isQuotaExhausted ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                <Lock className="h-4 w-4 shrink-0" />
                <span>Waktu layar hari ini sudah habis ({quotaMinutes} menit).</span>
              </div>
              <Button size="lg" variant="outline" className="w-full rounded-2xl" onClick={() => setExtraOpen(true)}>
                <Plus className="h-4 w-4" />
                Request Tambah Waktu ke Ortu
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button size="lg" className="flex-1 rounded-2xl bg-indigo-950 text-white hover:bg-indigo-900" onClick={() => startScreenTimer(me.id)}>
                <Play className="h-4 w-4" />
                Mulai Main
              </Button>
              <Button size="lg" variant="outline" className="rounded-2xl" onClick={() => setExtraOpen(true)} title="Minta tambahan waktu ke orangtua">
                <Plus className="h-4 w-4" />
                Tambah
              </Button>
            </div>
          )}
        </section>

        {/* Amanah Hari Ini */}
        <section className="rounded-3xl bg-[#FFF9ED] p-4 text-slate-900 shadow-lg shadow-black/10">
          <div className="mb-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Amanah Hari Ini</h2>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-emerald-700">{done}/{myTasks.length} selesai</span>
                  {pastTasksCount > 0 && (
                    <Link to="/child/history" className="text-slate-500 underline-offset-2 hover:text-emerald-700 hover:underline">
                      · {pastTasksCount} riwayat di kalender
                    </Link>
                  )}
                </div>
              </div>
              <Button size="sm" variant="outline" className="rounded-full" onClick={() => setManualOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                Lapor Manual
              </Button>
            </div>
            <Progress value={pct} barClassName="bg-emerald-600" />
          </div>

          <div className="space-y-2.5">
            {myTasks.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200/70 bg-white/80 p-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">{t.taskTitle}</p>
                  <p className="text-xs text-slate-500">+{t.points} poin · {t.status}</p>
                  {t.rejectionReason && (
                    <p className="mt-0.5 text-xs text-rose-600">Catatan ortu: {t.rejectionReason}</p>
                  )}
                </div>
                {t.status === 'todo' || t.status === 'rejected' ? (
                  <Button size="sm" variant="emerald" className="rounded-full" onClick={() => submitTask(t.id)}>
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
        </section>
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
