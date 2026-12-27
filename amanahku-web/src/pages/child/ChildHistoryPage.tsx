import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  MoonStar,
  Trophy,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ChildShell } from '@/components/layout/ChildShell';
import { Badge } from '@/components/ui/badge';
import { CalendarMonth, type CalendarDateMarkers } from '@/components/ui/calendar-month';
import { useAppData } from '@/lib/data/DataContext';
import type { PrayerName } from '@/lib/data/types';
import { todayIsoDate } from '@/lib/utils';

const SOURCE_LABELS: Record<string, string> = {
  task: 'Task Selesai',
  journal: 'Review Jurnal',
  adjustment: 'Bonus / Koreksi Ortu',
  planner: 'Planner Harian',
  refund: 'Pengembalian Poin',
  redeem: 'Tukar Hadiah',
  violation: 'Potongan Pelanggaran',
};

const PRAYER_NAMES: Record<PrayerName, string> = {
  subuh: 'Subuh',
  dzuhur: 'Dzuhur',
  ashar: 'Ashar',
  maghrib: 'Maghrib',
  isya: 'Isya',
};

function formatSelectedDateLabel(iso: string, today: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  const formatted = d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  if (iso === today) return `Hari Ini · ${formatted}`;
  return formatted;
}

export function ChildHistoryPage() {
  const { state, currentUser, childSummaries } = useAppData();
  const me = currentUser ?? state.members.find((m) => m.role === 'child')!;
  const summary = childSummaries.find((c) => c.member.id === me.id);
  const today = todayIsoDate();
  const [selectedDate, setSelectedDate] = useState<string>(today);

  const myTasksAll = state.taskInstances.filter((t) => t.memberId === me.id);
  const myPrayersAll = state.prayerLogs.filter((p) => p.memberId === me.id && p.status !== 'belum');
  const myQuransAll = state.quranLogs.filter((q) => q.memberId === me.id);
  const myViolationsAll = state.violations.filter((v) => v.memberId === me.id);
  const myLedgerAll = state.ledger.filter((l) => l.memberId === me.id);

  const markersByDate = useMemo(() => {
    const map: Record<string, CalendarDateMarkers> = {};
    const mark = (date: string, key: keyof CalendarDateMarkers) => {
      if (!date) return;
      map[date] = { ...(map[date] ?? {}), [key]: true };
    };
    myTasksAll.filter((t) => t.status === 'approved' || t.status === 'pending').forEach((t) => mark(t.date, 'hasTask'));
    myLedgerAll.forEach((l) => mark(l.createdAt, 'hasTask'));
    myPrayersAll.forEach((p) => mark(p.date, 'hasIbadah'));
    myQuransAll.forEach((q) => mark(q.date, 'hasIbadah'));
    myViolationsAll.forEach((v) => mark(v.date, 'hasViolation'));
    return map;
  }, [myTasksAll, myLedgerAll, myPrayersAll, myQuransAll, myViolationsAll]);

  const dayTasks = myTasksAll.filter((t) => t.date === selectedDate);
  const dayTasksDone = dayTasks.filter((t) => t.status === 'approved').length;
  const dayPrayers = myPrayersAll.filter((p) => p.date === selectedDate);
  const dayQurans = myQuransAll.filter((q) => q.date === selectedDate);
  const dayViolations = myViolationsAll.filter((v) => v.date === selectedDate);
  const dayLedger = myLedgerAll.filter((l) => l.createdAt === selectedDate);
  const dayPointsIn = dayLedger.filter((l) => l.amount > 0).reduce((acc, l) => acc + l.amount, 0);
  const dayPointsOut = dayLedger.filter((l) => l.amount < 0).reduce((acc, l) => acc + Math.abs(l.amount), 0);

  return (
    <ChildShell title="Kalender Riwayat & Rekapan">
      <div className="space-y-4">
        {/* Saldo Poin Total */}
        <div className="bento-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-5 w-5 text-emerald-600" />
            <div>
              <p className="text-xs text-slate-500">Saldo Poin Saat Ini</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{summary?.balance ?? 0} poin</p>
            </div>
          </div>
          <Badge variant="emerald">Ledger Resmi</Badge>
        </div>

        {/* Kalender Interaktif */}
        <div className="bento-card space-y-3 p-4">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Pilih Tanggal Rekapan</h2>
          </div>
          <CalendarMonth
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            markersByDate={markersByDate}
          />
        </div>

        {/* Header Tanggal Terpilih & Ringkasan */}
        <div className="bento-card space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {formatSelectedDateLabel(selectedDate, today)}
            </h2>
            <div className="flex items-center gap-1.5">
              <Badge variant="emerald">+{dayPointsIn} pts</Badge>
              {dayPointsOut > 0 && <Badge variant="rose">-{dayPointsOut} pts</Badge>}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-emerald-50/80 p-2.5 dark:bg-emerald-500/10">
              <p className="text-[11px] text-emerald-700 dark:text-emerald-300">Task</p>
              <p className="text-base font-extrabold text-slate-900 dark:text-white">
                {dayTasksDone}/{dayTasks.length}
              </p>
            </div>
            <div className="rounded-xl bg-amber-50/80 p-2.5 dark:bg-amber-500/10">
              <p className="text-[11px] text-amber-700 dark:text-amber-300">Ibadah</p>
              <p className="text-base font-extrabold text-slate-900 dark:text-white">
                {dayPrayers.length}/5 · {dayQurans.length} ngaji
              </p>
            </div>
            <div className="rounded-xl bg-rose-50/80 p-2.5 dark:bg-rose-500/10">
              <p className="text-[11px] text-rose-700 dark:text-rose-300">Pelanggaran</p>
              <p className="text-base font-extrabold text-slate-900 dark:text-white">{dayViolations.length}</p>
            </div>
          </div>
        </div>

        {/* Detail Task Hari Terpilih */}
        <div className="bento-card space-y-2.5 p-4">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Task / Amanah ({dayTasks.length})
          </h3>
          {dayTasks.length === 0 ? (
            <p className="text-xs text-slate-500">Tidak ada task tercatat pada tanggal ini.</p>
          ) : (
            <div className="space-y-2">
              {dayTasks.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{t.taskTitle}</p>
                    <p className="text-[11px] text-slate-500">+{t.points} poin</p>
                  </div>
                  <Badge variant={t.status === 'approved' ? 'emerald' : t.status === 'pending' ? 'amber' : t.status === 'rejected' ? 'rose' : 'slate'}>
                    {t.status === 'approved' ? 'Selesai' : t.status === 'pending' ? 'Menunggu ACC' : t.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detail Ibadah & Mengaji Hari Terpilih */}
        <div className="bento-card space-y-2.5 p-4">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
            <MoonStar className="h-4 w-4 text-amber-500" />
            Ibadah &amp; Mengaji ({dayPrayers.length} sholat · {dayQurans.length} ngaji)
          </h3>
          {dayPrayers.length === 0 && dayQurans.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada catatan ibadah pada tanggal ini.</p>
          ) : (
            <div className="space-y-2">
              {dayPrayers.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {dayPrayers.map((p) => (
                    <Badge key={p.prayer} variant={p.status === 'sudah' ? 'emerald' : 'amber'}>
                      {PRAYER_NAMES[p.prayer]} · {p.status}
                      {p.congregation ? ' (Jamaah)' : ''}
                    </Badge>
                  ))}
                </div>
              )}
              {dayQurans.map((q) => (
                <div key={q.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 p-2.5 text-xs dark:border-slate-800">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
                    <BookOpen className="h-3.5 w-3.5 text-teal-600" />
                    {q.mode === 'quran' ? "Al-Qur'an" : 'Iqra'} · {q.volumeOrSurah} ({q.startPos}–{q.endPos})
                  </span>
                  {q.signedBy && <Badge variant="emerald">Paraf {q.signedBy}</Badge>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detail Pelanggaran Hari Terpilih */}
        <div className="bento-card space-y-2.5 p-4">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-rose-700 dark:text-rose-400">
            <AlertTriangle className="h-4 w-4" />
            Pelanggaran ({dayViolations.length})
          </h3>
          {dayViolations.length === 0 ? (
            <p className="text-xs text-slate-500">Alhamdulillah, tidak ada pelanggaran pada tanggal ini.</p>
          ) : (
            <div className="space-y-2">
              {dayViolations.map((v) => (
                <div key={v.id} className="flex items-center justify-between gap-2 rounded-xl border border-rose-200/70 bg-rose-50/30 p-3 dark:border-rose-500/20 dark:bg-rose-500/5">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{v.title}</p>
                    <p className="text-[11px] text-slate-500">
                      {v.recordedBy}
                      {v.note ? ` · "${v.note}"` : ''}
                    </p>
                  </div>
                  <Badge variant="rose">-{v.xpPenalty} XP</Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detail Poin Masuk & Keluar Hari Terpilih */}
        <div className="bento-card space-y-2.5 p-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Catatan Poin Tanggal Ini ({dayLedger.length})
          </h3>
          {dayLedger.length === 0 ? (
            <p className="text-xs text-slate-500">Tidak ada transaksi poin pada tanggal ini.</p>
          ) : (
            <div className="space-y-2">
              {dayLedger.map((item) => {
                const positive = item.amount >= 0;
                return (
                  <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                          positive
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15'
                            : 'bg-rose-50 text-rose-600 dark:bg-rose-500/15'
                        }`}
                      >
                        {positive ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{item.note}</p>
                        <p className="text-[11px] text-slate-500">{SOURCE_LABELS[item.source] ?? item.source}</p>
                      </div>
                    </div>
                    <Badge variant={positive ? 'emerald' : 'rose'}>
                      {positive ? `+${item.amount}` : item.amount}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </ChildShell>
  );
}
