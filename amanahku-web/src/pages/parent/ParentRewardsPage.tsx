import { CheckCircle2, Gift, Plus, Sparkles, XCircle } from 'lucide-react';
import { useState } from 'react';
import { ParentShell } from '@/components/layout/ParentShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppData } from '@/lib/data/DataContext';

export function ParentRewardsPage() {
  const { state, createReward, decideRedemption, fulfillRedemption, decideRewardProposal } = useAppData();
  const [title, setTitle] = useState('');
  const [cost, setCost] = useState(50);
  const [category, setCategory] = useState('Keluarga');
  const [proposalCosts, setProposalCosts] = useState<Record<string, number>>({});
  const [proposalReasons, setProposalReasons] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createReward(title.trim(), Number(cost) || 50, category);
    setTitle('');
  };

  return (
    <ParentShell title="Toko Hadiah" subtitle="Kelola hadiah nyata, ACC request hadiah anak, dan penuhi penukaran">
      <div className="space-y-5">
        {/* Request Hadiah Baru dari Anak */}
        <div className="bento-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Sparkles className="h-4 w-4 text-sky-600" />
                Request Hadiah dari Anak ({state.rewardProposals.filter((p) => p.status === 'pending').length})
              </h2>
              <p className="text-xs text-slate-500">Tentukan harga poin lalu ACC agar langsung masuk ke Toko Hadiah, atau tolak dengan alasan.</p>
            </div>
          </div>

          {state.rewardProposals.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500 dark:bg-slate-800/40">
              Belum ada request hadiah dari anak.
            </p>
          ) : (
            <div className="space-y-2.5">
              {state.rewardProposals.map((p) => (
                <div key={p.id} className="flex flex-col gap-3 rounded-xl border border-slate-200/80 p-3.5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{p.title}</p>
                    <p className="text-xs text-slate-500">
                      Usulan <strong>{p.memberName}</strong> · {p.category} · {p.createdAt}
                      {p.note ? ` · "${p.note}"` : ''}
                    </p>
                    {p.rejectionReason && (
                      <p className="mt-0.5 text-xs text-rose-600">Alasan ditolak: {p.rejectionReason}</p>
                    )}
                  </div>

                  {p.status === 'pending' ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <Input
                        type="number"
                        min={1}
                        placeholder="Poin"
                        value={proposalCosts[p.id] ?? 100}
                        onChange={(e) => setProposalCosts({ ...proposalCosts, [p.id]: Number(e.target.value) })}
                        className="h-9 w-24 text-xs"
                        title="Harga poin jika di-ACC"
                      />
                      <Input
                        placeholder="Alasan (jika ditolak)"
                        value={proposalReasons[p.id] ?? ''}
                        onChange={(e) => setProposalReasons({ ...proposalReasons, [p.id]: e.target.value })}
                        className="h-9 w-40 text-xs"
                      />
                      <Button
                        size="sm"
                        variant="emerald"
                        onClick={() => decideRewardProposal(p.id, 'approved', proposalCosts[p.id] ?? 100)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        ACC
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => decideRewardProposal(p.id, 'rejected', undefined, proposalReasons[p.id])}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Tolak
                      </Button>
                    </div>
                  ) : (
                    <Badge variant={p.status === 'approved' ? 'emerald' : 'rose'}>
                      {p.status === 'approved' ? `Di-ACC (${p.assignedCostPoints} pts)` : 'Ditolak'}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <form onSubmit={submit} className="bento-card space-y-3 p-5 lg:col-span-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Tambah Hadiah</h2>
            <Input placeholder="Nama hadiah nyata" value={title} onChange={(e) => setTitle(e.target.value)} required />
            <div className="grid grid-cols-2 gap-2.5">
              <Input type="number" min={1} value={cost} onChange={(e) => setCost(Number(e.target.value))} required />
              <Input placeholder="Kategori" value={category} onChange={(e) => setCategory(e.target.value)} required />
            </div>
            <Button type="submit" className="w-full">
              <Plus className="h-4 w-4" />
              Simpan Hadiah
            </Button>
          </form>

          <div className="bento-card p-5 lg:col-span-7">
            <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">Katalog Hadiah ({state.rewards.length})</h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {state.rewards.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{r.title}</p>
                    <p className="text-xs text-slate-500">{r.category}</p>
                  </div>
                  <Badge variant="amber">{r.costPoints} pts</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bento-card p-5">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Gift className="h-4 w-4 text-amber-500" />
            Riwayat &amp; Antrean Penukaran
          </h2>
          <div className="space-y-2.5">
            {state.redemptions.map((rd) => (
              <div key={rd.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{rd.rewardTitle}</p>
                  <p className="text-xs text-slate-500">{rd.memberName} · {rd.costSnapshot} poin · {rd.createdAt}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={rd.status === 'fulfilled' ? 'emerald' : rd.status === 'rejected' ? 'rose' : 'amber'}>
                    {rd.status}
                  </Badge>
                  {rd.status === 'pending' && (
                    <>
                      <Button size="sm" variant="emerald" onClick={() => decideRedemption(rd.id, 'approved')}>Setujui</Button>
                      <Button size="sm" variant="destructive" onClick={() => decideRedemption(rd.id, 'rejected')}>Tolak</Button>
                    </>
                  )}
                  {rd.status === 'approved' && (
                    <Button size="sm" onClick={() => fulfillRedemption(rd.id)}>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Terpenuhi
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ParentShell>
  );
}
