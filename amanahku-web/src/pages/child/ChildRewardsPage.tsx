import { Gift, Send, Sparkles, Trophy } from 'lucide-react';
import { useState } from 'react';
import { ChildShell } from '@/components/layout/ChildShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useAppData } from '@/lib/data/DataContext';

export function ChildRewardsPage() {
  const { state, currentUser, childSummaries, redeemReward, proposeReward } = useAppData();
  const me = currentUser ?? state.members.find((m) => m.role === 'child')!;
  const summary = childSummaries.find((c) => c.member.id === me.id);
  const balance = summary?.balance ?? 0;

  const [requestOpen, setRequestOpen] = useState(false);
  const [reqTitle, setReqTitle] = useState('');
  const [reqCategory, setReqCategory] = useState('Edukasi');
  const [reqNote, setReqNote] = useState('');

  const myProposals = state.rewardProposals.filter((p) => p.memberId === me.id);
  const myRedemptions = state.redemptions.filter((r) => r.memberId === me.id);

  const handlePropose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqTitle.trim()) return;
    proposeReward(me.id, reqTitle, reqCategory, reqNote);
    setReqTitle('');
    setReqNote('');
    setRequestOpen(false);
  };

  return (
    <ChildShell title="Toko Hadiah">
      <div className="space-y-4">
        <div className="bento-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-5 w-5 text-emerald-600" />
            <div>
              <p className="text-xs text-slate-500">Saldo poin kamu</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{balance} poin</p>
            </div>
          </div>
          <Button size="sm" onClick={() => setRequestOpen(true)}>
            <Sparkles className="h-3.5 w-3.5" />
            Request Hadiah Baru
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {state.rewards.map((r) => (
            <div key={r.id} className="bento-card flex flex-col justify-between gap-3 p-4">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <Gift className="h-4 w-4 text-amber-500" />
                  <Badge variant="amber">{r.costPoints} poin</Badge>
                </div>
                <p className="font-semibold text-slate-900 dark:text-white">{r.title}</p>
                <p className="text-xs text-slate-500">{r.category}</p>
              </div>
              <Button
                variant="emerald"
                className="w-full"
                disabled={balance < r.costPoints}
                onClick={() => redeemReward(r.id, me.id)}
              >
                {balance >= r.costPoints ? 'Tukar Hadiah' : 'Poin belum cukup'}
              </Button>
            </div>
          ))}
        </div>

        {myProposals.length > 0 && (
          <div className="bento-card space-y-2.5 p-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Request Hadiah Kamu</h2>
            {myProposals.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{p.title}</p>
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
          <div className="bento-card space-y-2.5 p-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Penukaran Kamu</h2>
            {myRedemptions.map((rd) => (
              <div key={rd.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{rd.rewardTitle}</p>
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
