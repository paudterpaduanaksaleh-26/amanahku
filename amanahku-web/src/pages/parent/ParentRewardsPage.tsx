import { CheckCircle2, Gift, Pencil, Plus, Sparkles, Trash2, XCircle } from 'lucide-react';
import { useState } from 'react';
import { ParentShell } from '@/components/layout/ParentShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useAppData } from '@/lib/data/DataContext';
import type { Reward } from '@/lib/data/types';

const POINT_PRESETS = [
  { label: '50 pts · Harian', value: 50 },
  { label: '80 pts · Camilan', value: 80 },
  { label: '100 pts · Akhir Pekan', value: 100 },
  { label: '250 pts · Edukasi', value: 250 },
  { label: '500 pts · Spesial', value: 500 },
];

export function ParentRewardsPage() {
  const {
    state,
    createReward,
    updateReward,
    deleteReward,
    decideRedemption,
    fulfillRedemption,
    decideRewardProposal,
  } = useAppData();

  const [title, setTitle] = useState('');
  const [cost, setCost] = useState(50);
  const [category, setCategory] = useState('Keluarga');
  const [proposalCosts, setProposalCosts] = useState<Record<string, number>>({});
  const [proposalReasons, setProposalReasons] = useState<Record<string, string>>({});

  // Edit reward dialog state
  const [editing, setEditing] = useState<Reward | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCost, setEditCost] = useState(50);
  const [editCategory, setEditCategory] = useState('Keluarga');
  const [editActive, setEditActive] = useState(true);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createReward(title.trim(), Number(cost) || 50, category);
    setTitle('');
  };

  const openEdit = (reward: Reward) => {
    setEditing(reward);
    setEditTitle(reward.title);
    setEditCost(reward.costPoints);
    setEditCategory(reward.category);
    setEditActive(reward.active !== false);
  };

  const submitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editTitle.trim()) return;
    updateReward(editing.id, {
      title: editTitle,
      costPoints: Number(editCost) || 1,
      category: editCategory,
      active: editActive,
    });
    setEditing(null);
  };

  return (
    <ParentShell title="Toko Hadiah" subtitle="Atur nilai poin tukar hadiah, ACC request anak, dan penuhi penukaran">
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
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Tambah Hadiah &amp; Nilai Poin</h2>
              <p className="text-xs text-slate-500">
                Sesuaikan poin hadiah dengan rata-rata poin task harian (+5 s.d. +20 poin/task).
              </p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Nama Hadiah</label>
              <Input placeholder="Contoh: Es krim akhir pekan" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Nilai Poin Tukar</label>
                <Input type="number" min={1} value={cost} onChange={(e) => setCost(Number(e.target.value))} required />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Kategori</label>
                <Input placeholder="Kategori" value={category} onChange={(e) => setCategory(e.target.value)} required />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {POINT_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setCost(preset.value)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    cost === preset.value
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <Button type="submit" className="w-full">
              <Plus className="h-4 w-4" />
              Simpan Hadiah
            </Button>
          </form>

          <div className="bento-card p-5 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Pengaturan Katalog &amp; Nilai Poin ({state.rewards.length})
                </h2>
                <p className="text-xs text-slate-500">Klik ikon edit untuk mengubah harga poin, kategori, atau status aktif hadiah.</p>
              </div>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {state.rewards.map((r) => (
                <div
                  key={r.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${
                    r.active === false
                      ? 'border-slate-200/60 bg-slate-50/70 opacity-65 dark:border-slate-800 dark:bg-slate-900/40'
                      : 'border-slate-200/80 dark:border-slate-800'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{r.title}</p>
                    <p className="text-xs text-slate-500">
                      {r.category} {r.active === false ? '· Nonaktif' : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge variant="amber">{r.costPoints} pts</Badge>
                    <button
                      type="button"
                      onClick={() => openEdit(r)}
                      title="Edit nilai poin & detail hadiah"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteReward(r.id)}
                      title="Hapus hadiah"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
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

      {/* Modal Edit Hadiah & Nilai Poin */}
      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogTitle>Atur Hadiah &amp; Nilai Poin</DialogTitle>
          <DialogDescription>Ubah nama hadiah, nilai poin penukaran, kategori, atau tampilkan/sembunyikan dari anak.</DialogDescription>
          <form onSubmit={submitEdit} className="mt-4 space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Nama Hadiah</label>
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Nilai Poin Tukar</label>
                <Input type="number" min={1} value={editCost} onChange={(e) => setEditCost(Number(e.target.value))} required />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Kategori</label>
                <Input value={editCategory} onChange={(e) => setEditCategory(e.target.value)} required />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={editActive}
                onChange={(e) => setEditActive(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600"
              />
              Aktif &amp; tampil di Toko Hadiah Anak
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Batal</Button>
              <Button type="submit" variant="emerald">Simpan Pengaturan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </ParentShell>
  );
}
