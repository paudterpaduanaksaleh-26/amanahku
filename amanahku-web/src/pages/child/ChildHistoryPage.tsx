import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Calendar, CheckCircle2, History, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ChildShell } from '@/components/layout/ChildShell';
import { Badge } from '@/components/ui/badge';
import { useAppData } from '@/lib/data/DataContext';
import type { LedgerEntry, TaskInstance } from '@/lib/data/types';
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

function formatDateHeading(iso: string, today: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  const t = new Date(`${today}T00:00:00`);
  const diffDays = Math.round((t.getTime() - d.getTime()) / 86400000);
  const formatted = d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
  if (diffDays === 0) return `Hari Ini · ${formatted}`;
  if (diffDays === 1) return `Kemarin · ${formatted}`;
  return formatted;
}

export function ChildHistoryPage() {
  const { state, currentUser, childSummaries } = useAppData();
  const me = currentUser ?? state.members.find((m) => m.role === 'child')!;
  const summary = childSummaries.find((c) => c.member.id === me.id);
  const today = todayIsoDate();
  const [selectedDate, setSelectedDate] = useState<string>('all');

  const myLedger = state.ledger.filter((l) => l.memberId === me.id);
  const myViolations = state.violations.filter((v) => v.memberId === me.id);
  const pastTasks = state.taskInstances.filter((t) => t.memberId === me.id && t.date < today);

  const availableDates = useMemo(() => {
    const set = new Set<string>([
      ...pastTasks.map((t) => t.date),
      ...myLedger.map((l) => l.createdAt),
    ]);
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [pastTasks, myLedger]);

  const filteredPastTasks = useMemo(
    () => (selectedDate === 'all' ? pastTasks : pastTasks.filter((t) => t.date === selectedDate)),
    [pastTasks, selectedDate],
  );

  const tasksByDate = useMemo(() => {
    const map = new Map<string, TaskInstance[]>();
    for (const t of filteredPastTasks) {
      const list = map.get(t.date) ?? [];
      list.push(t);
      map.set(t.date, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredPastTasks]);

  const filteredLedger = useMemo(
    () => (selectedDate === 'all' ? myLedger : myLedger.filter((l) => l.createdAt === selectedDate)),
    [myLedger, selectedDate],
  );

  const ledgerByDate = useMemo(() => {
    const map = new Map<string, LedgerEntry[]>();
    for (const item of filteredLedger) {
      const list = map.get(item.createdAt) ?? [];
      list.push(item);
      map.set(item.createdAt, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredLedger]);

  const totalEarned = myLedger.filter((l) => l.amount > 0).reduce((acc, l) => acc + l.amount, 0);
  const totalSpent = myLedger.filter((l) => l.amount < 0).reduce((acc, l) => acc + Math.abs(l.amount), 0);

  const breakdown = ['task', 'journal', 'adjustment', 'planner', 'refund', 'redeem', 'violation']
    .map((src) => ({
      source: src,
      label: SOURCE_LABELS[src] ?? src,
      total: myLedger.filter((l) => l.source === src).reduce((acc, l) => acc + l.amount, 0),
      count: myLedger.filter((l) => l.source === src).length,
    }))
    .filter((row) => row.count > 0);

  return (
    <ChildShell title="Riwayat Poin & Amanah">
      <div className="space-y-4">
        <div className="bento-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-5 w-5 text-emerald-600" />
            <div>
              <p className="text-xs text-slate-500">Saldo Poin Saat Ini</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{summary?.balance ?? 0} poin</p>
              <p className="text-[11px] text-slate-500">
                Total masuk <strong className="text-emerald-600">+{totalEarned}</strong> · Total terpakai{' '}
                <strong className="text-rose-600">-{totalSpent}</strong>
              </p>
            </div>
          </div>
          <Badge variant="emerald">Ledger Resmi</Badge>
        </div>

        {/* Filter Tanggal Harian */}
        {availableDates.length > 0 && (
          <div className="bento-card flex flex-wrap items-center justify-between gap-2 p-3.5">
            <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
              <Calendar className="h-4 w-4 text-emerald-600" />
              Filter Harian
            </span>
            <select
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="min-h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="all">Semua Hari (Dikelompokkan per Tanggal)</option>
              {availableDates.map((d) => (
                <option key={d} value={d}>
                  {formatDateHeading(d, today)}
                </option>
              ))}
            </select>
          </div>
        )}

        {breakdown.length > 0 && (
          <div className="bento-card space-y-2.5 p-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Rincian Perolehan &amp; Pemakaian Poin</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {breakdown.map((row) => {
                const pos = row.total >= 0;
                return (
                  <div key={row.source} className="flex items-center justify-between rounded-xl border border-slate-200/80 px-3 py-2.5 text-xs dark:border-slate-800">
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{row.label}</p>
                      <p className="text-[11px] text-slate-500">{row.count} kali tercatat</p>
                    </div>
                    <Badge variant={pos ? 'emerald' : 'rose'}>
                      {pos ? `+${row.total} pts` : `${row.total} pts`}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Riwayat Amanah Dikelompokkan per Hari */}
        {tasksByDate.length > 0 && (
          <div className="space-y-3">
            <h2 className="flex items-center gap-1.5 px-1 text-sm font-bold text-slate-900 dark:text-white">
              <History className="h-4 w-4 text-emerald-600" />
              Riwayat Amanah Harian ({filteredPastTasks.length})
            </h2>
            {tasksByDate.map(([date, list]) => {
              const approvedCount = list.filter((t) => t.status === 'approved').length;
              const earnedPts = list.filter((t) => t.status === 'approved').reduce((acc, t) => acc + t.points, 0);
              return (
                <div key={date} className="bento-card space-y-2.5 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 dark:border-slate-800">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {formatDateHeading(date, today)}
                    </p>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="slate">{approvedCount}/{list.length} selesai</Badge>
                      <Badge variant="emerald">+{earnedPts} pts</Badge>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {list.map((t) => (
                      <div key={t.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 p-2.5 dark:border-slate-800">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{t.taskTitle}</p>
                          <p className="text-[11px] text-slate-500">+{t.points} poin</p>
                        </div>
                        <Badge variant={t.status === 'approved' ? 'emerald' : t.status === 'pending' ? 'amber' : t.status === 'rejected' ? 'rose' : 'slate'}>
                          {t.status === 'approved' ? (
                            <span className="inline-flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              Selesai
                            </span>
                          ) : (
                            t.status
                          )}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {myViolations.length > 0 && (
          <div className="bento-card space-y-2.5 p-4">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-rose-700 dark:text-rose-400">
              <AlertTriangle className="h-4 w-4" />
              Catatan Pelanggaran ({myViolations.length})
            </h2>
            {myViolations.map((v) => (
              <div key={v.id} className="flex items-center justify-between gap-2 rounded-xl border border-rose-200/70 bg-rose-50/30 p-3 dark:border-rose-500/20 dark:bg-rose-500/5">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{v.title}</p>
                  <p className="text-[11px] text-slate-500">
                    {v.date} · {v.recordedBy}
                    {v.note ? ` · "${v.note}"` : ''}
                  </p>
                </div>
                <Badge variant="rose">-{v.xpPenalty} XP</Badge>
              </div>
            ))}
          </div>
        )}

        {/* Catatan Poin Masuk & Keluar Dikelompokkan per Hari */}
        <div className="bento-card space-y-3 p-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Catatan Poin Masuk &amp; Keluar (Harian)</h2>
          {ledgerByDate.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">Belum ada riwayat poin.</p>
          ) : (
            <div className="space-y-3">
              {ledgerByDate.map(([date, entries]) => (
                <div key={date} className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {formatDateHeading(date, today)}
                  </p>
                  {entries.map((item) => {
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
                            <p className="text-[11px] text-slate-500">
                              {SOURCE_LABELS[item.source] ?? item.source}
                            </p>
                          </div>
                        </div>
                        <Badge variant={positive ? 'emerald' : 'rose'}>
                          {positive ? `+${item.amount}` : item.amount}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ChildShell>
  );
}
