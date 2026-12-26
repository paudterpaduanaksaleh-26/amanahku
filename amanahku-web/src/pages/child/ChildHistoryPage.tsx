import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Trophy } from 'lucide-react';
import { ChildShell } from '@/components/layout/ChildShell';
import { Badge } from '@/components/ui/badge';
import { useAppData } from '@/lib/data/DataContext';

export function ChildHistoryPage() {
  const { state, currentUser, childSummaries } = useAppData();
  const me = currentUser ?? state.members.find((m) => m.role === 'child')!;
  const summary = childSummaries.find((c) => c.member.id === me.id);
  const myLedger = state.ledger.filter((l) => l.memberId === me.id);
  const myViolations = state.violations.filter((v) => v.memberId === me.id);

  return (
    <ChildShell title="Riwayat Poin">
      <div className="space-y-4">
        <div className="bento-card flex items-center justify-between p-4">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-5 w-5 text-emerald-600" />
            <div>
              <p className="text-xs text-slate-500">Saldo Poin Saat Ini</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{summary?.balance ?? 0} poin</p>
            </div>
          </div>
          <Badge variant="emerald">Ledger Resmi</Badge>
        </div>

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
                      <p className="text-[11px] capitalize text-slate-500">
                        {item.source} · {item.createdAt}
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
