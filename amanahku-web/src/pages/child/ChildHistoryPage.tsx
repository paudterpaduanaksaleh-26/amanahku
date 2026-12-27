import { AlertTriangle, ArrowDownLeft, ArrowUpRight, CheckCircle2, History, Trophy } from 'lucide-react';
import { ChildShell } from '@/components/layout/ChildShell';
import { Badge } from '@/components/ui/badge';
import { useAppData } from '@/lib/data/DataContext';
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

export function ChildHistoryPage() {
  const { state, currentUser, childSummaries } = useAppData();
  const me = currentUser ?? state.members.find((m) => m.role === 'child')!;
  const summary = childSummaries.find((c) => c.member.id === me.id);
  const today = todayIsoDate();
  const myLedger = state.ledger.filter((l) => l.memberId === me.id);
  const myViolations = state.violations.filter((v) => v.memberId === me.id);
  const pastTasks = state.taskInstances.filter((t) => t.memberId === me.id && t.date < today);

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
    <ChildShell title="Riwayat Poin">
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

        {pastTasks.length > 0 && (
          <div className="bento-card space-y-2.5 p-4">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
              <History className="h-4 w-4 text-emerald-600" />
              Riwayat Amanah Sebelumnya ({pastTasks.length})
            </h2>
            <div className="space-y-2">
              {pastTasks.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{t.taskTitle}</p>
                    <p className="text-[11px] text-slate-500">
                      {t.date} · +{t.points} poin
                    </p>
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

        <div className="bento-card space-y-2.5 p-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Catatan Poin Masuk &amp; Keluar</h2>
          {myLedger.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">Belum ada riwayat poin.</p>
          ) : (
            myLedger.map((item) => {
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
                        {SOURCE_LABELS[item.source] ?? item.source} · {item.createdAt}
                      </p>
                    </div>
                  </div>
                  <Badge variant={positive ? 'emerald' : 'rose'}>
                    {positive ? `+${item.amount}` : item.amount}
                  </Badge>
                </div>
              );
            })
          )}
        </div>
      </div>
    </ChildShell>
  );
}
