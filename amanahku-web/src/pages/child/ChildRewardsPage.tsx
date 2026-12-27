import { ArrowDownLeft, ArrowUpRight, ChevronDown, ChevronUp, Gift, Send, Sparkles, Trophy } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChildShell } from '@/components/layout/ChildShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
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

export function ChildRewardsPage() {
  const { state, currentUser, childSummaries, redeemReward, proposeReward } = useAppData();
  const me = currentUser ?? state.members.find((m) => m.role === 'child')!;
  const summary = childSummaries.find((c) => c.member.id === me.id);
  const balance = summary?.balance ?? 0;

  const [requestOpen, setRequestOpen] = useState(false);
  const [reqTitle, setReqTitle] = useState('');
  const [reqCategory, setReqCategory] = useState('Edukasi');
  const [reqNote, setReqNote] = useState('');
  const [showPointDetails, setShowPointDetails] = useState(true);

  const activeRewards = state.rewards.filter((r) => r.active !== false);
  const myProposals = state.rewardProposals.filter((p) => p.memberId === me.id);
  const myRedemptions = state.redemptions.filter((r) => r.memberId === me.id);
  const today = todayIsoDate();
  const myLedger = state.ledger.filter((l) => l.memberId === me.id);
  const myOpenTasks = state.taskInstances.filter((t) => t.memberId === me.id && t.date === today && t.status !== 'approved');

  const totalEarned = myLedger.filter((l) => l.amount > 0).reduce((acc, l) => acc + l.amount, 0);
  const totalSpent = myLedger.filter((l) => l.amount < 0).reduce((acc, l) => acc + Math.abs(l.amount), 0);

  const bySource = ['task', 'journal', 'adjustment', 'planner', 'refund', 'redeem', 'violation']
    .map((src) => ({
      source: src,
      label: SOURCE_LABELS[src] ?? src,
      total: myLedger.filter((l) => l.source === src).reduce((acc, l) => acc + l.amount, 0),
      count: myLedger.filter((l) => l.source === src).length,
    }))
    .filter((row) => row.count > 0);

  const handlePropose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqTitle.trim()) return;
    proposeReward(me.id, reqTitle, reqCategory, reqNote);
    setReqTitle('');
    setReqNote('');
    setRequestOpen(false);
  };

  const heroGradient = summary?.rank.tier.heroGradient ?? 'from-emerald-600 via-emerald-700 to-teal-900';

  return (
    <ChildShell title="Toko Hadiah" heroGradient={heroGradient}>
      <div className="space-y-4">
        {/* Saldo Poin (Warm Amber Organic Card) */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-gradient-to-br from-amber-400 via-amber-400 to-orange-500 p-4 text-slate-950 shadow-xl shadow-black/15">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-6 w-6 text-slate-900" />
            <div>
              <p className="text-xs font-semibold text-slate-900/75">Saldo poin kamu</p>
              <p className="text-2xl font-extrabold text-slate-950">{balance} poin</p>
              <p className="text-[11px] font-medium text-slate-900/80">
                Masuk <strong>+{totalEarned}</strong> · Terpakai <strong>-{totalSpent}</strong>
              </p>
            </div>
          </div>
          <Button size="sm" className="rounded-full bg-indigo-950 text-white hover:bg-indigo-900" onClick={() => setRequestOpen(true)}>
            <Sparkles className="h-3.5 w-3.5" />
            Request Hadiah Baru
          </Button>
        </div>

        {/* Rincian Perolehan Poin Anak */}
        <div className="rounded-3xl bg-[#FFF9ED] p-4 text-slate-900 shadow-lg shadow-black/10">
          <button
            type="button"
            onClick={() => setShowPointDetails((v) => !v)}
            className="flex w-full items-center justify-between text-left"
          >
            <div>
              <h2 className="text-sm font-bold text-slate-900">Rincian Perolehan Poin Kamu</h2>
              <p className="text-[11px] text-slate-500">Lihat asal poin masuk, pemakaian hadiah, &amp; peluang poin hari ini</p>
            </div>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-slate-700">
              {showPointDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </span>
          </button>

          {showPointDetails && (
            <div className="mt-3 space-y-3 border-t border-slate-100 pt-3 dark:border-slate-800">
              {bySource.length === 0 ? (
                <p className="text-xs text-slate-500">Belum ada poin tercatat. Selesaikan task atau jurnal harian untuk mulai kumpulkan poin!</p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {bySource.map((row) => {
                    const pos = row.total >= 0;
                    return (
                      <div key={row.source} className="flex items-center justify-between rounded-xl border border-slate-200/80 px-3 py-2 text-xs dark:border-slate-800">
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-100">{row.label}</p>
                          <p className="text-[11px] text-slate-500">{row.count} aktivitas</p>
                        </div>
                        <Badge variant={pos ? 'emerald' : 'rose'}>
                          {pos ? `+${row.total} pts` : `${row.total} pts`}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}

              {myOpenTasks.length > 0 && (
                <div className="rounded-xl bg-emerald-50/70 p-3 dark:bg-emerald-500/10">
                  <p className="mb-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    Peluang Poin Tambahan Hari Ini ({myOpenTasks.length} amanah)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {myOpenTasks.slice(0, 5).map((t) => (
                      <span
                        key={t.id}
                        className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 ring-1 ring-emerald-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-emerald-500/30"
                      >
                        {t.taskTitle} <strong className="text-emerald-600">+{t.points}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {myLedger.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">5 Transaksi Poin Terakhir</span>
                    <Link to="/child/history" className="font-semibold text-emerald-600 hover:underline">
                      Lihat Semua
                    </Link>
                  </div>
                  {myLedger.slice(0, 5).map((item) => {
                    const pos = item.amount >= 0;
                    return (
                      <div key={item.id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs dark:bg-slate-900/60">
                        <div className="flex min-w-0 items-center gap-2">
                          {pos ? (
                            <ArrowDownLeft className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          ) : (
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                          )}
                          <span className="truncate text-slate-700 dark:text-slate-200">{item.note}</span>
                        </div>
                        <span className={`shrink-0 font-bold ${pos ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {pos ? `+${item.amount}` : item.amount}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Daftar Hadiah */}
        <div className="grid gap-3 sm:grid-cols-2">
          {activeRewards.map((r) => (
            <div key={r.id} className="flex flex-col justify-between gap-3 rounded-3xl bg-[#FFF9ED] p-4 text-slate-900 shadow-lg shadow-black/10">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <Gift className="h-4 w-4 text-amber-500" />
                  <Badge variant="amber">{r.costPoints} poin</Badge>
                </div>
                <p className="font-semibold text-slate-900">{r.title}</p>
                <p className="text-xs text-slate-500">{r.category}</p>
              </div>
              <Button
                className="w-full rounded-2xl bg-indigo-950 text-white hover:bg-indigo-900 disabled:bg-slate-200 disabled:text-slate-500"
                disabled={balance < r.costPoints}
                onClick={() => redeemReward(r.id, me.id)}
              >
                {balance >= r.costPoints ? 'Tukar Hadiah' : `Kurang ${r.costPoints - balance} poin`}
              </Button>
            </div>
          ))}
        </div>

        {myProposals.length > 0 && (
          <div className="space-y-2.5 rounded-3xl bg-[#FFF9ED] p-4 text-slate-900 shadow-lg shadow-black/10">
            <h2 className="text-sm font-bold text-slate-900">Request Hadiah Kamu</h2>
            {myProposals.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/70 bg-white/80 p-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{p.title}</p>
                  <p className="text-xs text-slate-500">
                    {p.category}
                    {p.note ? ` · ${p.note}` : ''}
                  </p>
                  {p.rejectionReason && (
                    <p className="mt-0.5 text-xs text-rose-600">Alasan ortu: {p.rejectionReason}</p>
                  )}
                </div>
                <Badge variant={p.status === 'approved' ? 'emerald' : p.status === 'rejected' ? 'rose' : 'amber'}>
                  {p.status === 'approved'
                    ? `Di-ACC (${p.assignedCostPoints} pts)`
                    : p.status === 'rejected'
                      ? 'Ditolak'
                      : 'Menunggu ACC Ortu'}
                </Badge>
              </div>
            ))}
          </div>
        )}

        {myRedemptions.length > 0 && (
          <div className="space-y-2.5 rounded-3xl bg-[#FFF9ED] p-4 text-slate-900 shadow-lg shadow-black/10">
            <h2 className="text-sm font-bold text-slate-900">Penukaran Kamu</h2>
            {myRedemptions.map((rd) => (
              <div key={rd.id} className="flex items-center justify-between gap-2 rounded-2xl border border-amber-200/70 bg-white/80 p-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{rd.rewardTitle}</p>
                  <p className="text-xs text-slate-500">{rd.costSnapshot} poin · {rd.createdAt}</p>
                </div>
                <Badge variant={rd.status === 'fulfilled' ? 'emerald' : rd.status === 'rejected' ? 'rose' : 'amber'}>
                  {rd.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Request Hadiah */}
      <Dialog open={requestOpen} onOpenChange={setRequestOpen}>
        <DialogContent>
          <DialogTitle>Request Hadiah ke Orangtua</DialogTitle>
          <DialogDescription>
            Usulkan hadiah yang kamu inginkan. Jika di-ACC orangtua, hadiah akan muncul di Toko Hadiah beserta harga poinnya.
          </DialogDescription>
          <form onSubmit={handlePropose} className="mt-4 space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Hadiah yang Diinginkan</label>
              <Input
                placeholder="Contoh: Buku komik sains / Main sepeda ke taman"
                value={reqTitle}
                onChange={(e) => setReqTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Kategori</label>
              <select
                value={reqCategory}
                onChange={(e) => setReqCategory(e.target.value)}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="Edukasi">Edukasi</option>
                <option value="Camilan">Camilan</option>
                <option value="Aktivitas">Aktivitas</option>
                <option value="Keluarga">Keluarga</option>
                <option value="Spesial">Spesial</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Alasan / Catatan (opsional)</label>
              <Input
                placeholder="Contoh: Untuk hadiah ulang tahun / bacaan liburan"
                value={reqNote}
                onChange={(e) => setReqNote(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setRequestOpen(false)}>Batal</Button>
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
