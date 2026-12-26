import { Camera, Clock, Copy, Eye, EyeOff, KeyRound, Pencil, Plus, RotateCcw, Shield, SlidersHorizontal, Trash2, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { ParentShell } from '@/components/layout/ParentShell';
import { RankBadgePill, RankBreakdownGrid, RankEmblem } from '@/components/rank/RankBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { MemberAvatar } from '@/components/ui/member-avatar';
import { Progress } from '@/components/ui/progress';
import { useAppData } from '@/lib/data/DataContext';
import type { Member, Role } from '@/lib/data/types';
import { resolveRankTiers, type RankTierConfig } from '@/lib/domain/rank';

function resizeImageToDataUrl(file: File, maxSize = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('File gambar tidak valid'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}

export function ParentFamilyPage() {
  const {
    state,
    currentUser,
    children,
    childSummaries,
    adjustPoints,
    updateMember,
    addMember,
    deleteMember,
    updateRankTiers,
    resetRankTiers,
    resetSimulationZero,
    updateScreenQuota,
    updateFamilyName,
  } = useAppData();

  const [quotaInput, setQuotaInput] = useState<number>(state.screenQuotaMinutes ?? 60);
  const [familyNameInput, setFamilyNameInput] = useState<string>(state.family.name);
  const [targetId, setTargetId] = useState(children[0]?.id ?? '');
  const [amount, setAmount] = useState(10);
  const [note, setNote] = useState('');

  // Pengaturan 8 Tier Rank
  const [tierModalOpen, setTierModalOpen] = useState(false);
  const [draftTiers, setDraftTiers] = useState<RankTierConfig[]>(state.rankTiers);

  // Edit member modal
  const [editing, setEditing] = useState<Member | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [editPin, setEditPin] = useState('');
  const [editAvatarUrl, setEditAvatarUrl] = useState<string | null | undefined>(undefined);

  // Add member modal
  const [addOpen, setAddOpen] = useState(false);
  const [newRole, setNewRole] = useState<Role>('child');
  const [newName, setNewName] = useState('');
  const [newSecret, setNewSecret] = useState('');

  // Delete confirmation modal
  const [deleting, setDeleting] = useState<Member | null>(null);

  const handleCopy = () => {
    void navigator.clipboard?.writeText(state.family.pairingCode);
    toast.success('Kode pairing keluarga disalin!');
  };

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetId || !note.trim() || amount === 0) return;
    adjustPoints(targetId, Number(amount), note.trim());
    setNote('');
  };

  const openTierModal = () => {
    setDraftTiers(resolveRankTiers(state.rankTiers).map((t) => ({ id: t.id, name: t.name, minXp: t.minXp })));
    setTierModalOpen(true);
  };

  const submitTiers = (e: React.FormEvent) => {
    e.preventDefault();
    for (let i = 1; i < draftTiers.length; i++) {
      if (Number(draftTiers[i].minXp) <= Number(draftTiers[i - 1].minXp)) {
        toast.error(`Minimal XP ${draftTiers[i].name} harus lebih besar dari ${draftTiers[i - 1].name}.`);
        return;
      }
    }
    updateRankTiers(
      draftTiers.map((t, idx) => ({
        ...t,
        name: t.name.trim() || state.rankTiers[idx].name,
        minXp: idx === 0 ? 0 : Math.max(1, Number(t.minXp)),
      })),
    );
    setTierModalOpen(false);
  };

  const resolvedPreviewTiers = resolveRankTiers(draftTiers);

  const openEdit = (m: Member) => {
    setEditing(m);
    setEditName(m.name);
    setEditEmail(m.email ?? '');
    setEditPassword(m.password ?? 'amanah123');
    setShowEditPassword(false);
    setEditPin('');
    setEditAvatarUrl(m.avatarUrl);
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setEditAvatarUrl(dataUrl);
      toast.success('Foto siap disimpan.');
    } catch {
      toast.error('Gagal memproses gambar.');
    }
  };

  const submitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.role === 'child' && editPin && !/^\d{6}$/.test(editPin)) {
      toast.error('PIN anak harus tepat 6 digit angka.');
      return;
    }
    if (editing.role !== 'child' && editPassword.trim().length < 4) {
      toast.error('Kata sandi ortu minimal 4 karakter.');
      return;
    }
    updateMember(editing.id, {
      name: editName,
      email: editing.role !== 'child' ? editEmail : undefined,
      password: editing.role !== 'child' ? editPassword : undefined,
      pin: editing.role === 'child' && editPin ? editPin : undefined,
      avatarUrl: editAvatarUrl,
    });
    setEditing(null);
  };

  const submitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newRole === 'child' && !/^\d{6}$/.test(newSecret)) {
      toast.error('PIN anak harus tepat 6 digit angka.');
      return;
    }
    addMember(newRole, newName, newSecret);
    setNewName('');
    setNewSecret('');
    setAddOpen(false);
  };

  return (
    <ParentShell title="Keluarga & Koreksi Poin" subtitle="Kelola nama, foto profil, PIN anak, kode pairing, dan ledger poin">
      <div className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          {/* Setelan Batas Waktu Layar Harian */}
        <div className="bento-card p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Clock className="h-4 w-4 text-emerald-600" />
                Setelan Batas Waktu Layar Harian
              </h2>
              <p className="text-xs text-slate-500">
                Default maksimal 60 menit (1 jam). Saat waktu habis, layar anak otomatis terblokir &amp; keluar paksa dikenai penalti XP/poin.
              </p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateScreenQuota(quotaInput);
              }}
              className="flex flex-wrap items-center gap-2"
            >
              {[30, 60, 90, 120].map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => {
                    setQuotaInput(min);
                    updateScreenQuota(min);
                  }}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    (state.screenQuotaMinutes ?? 60) === min
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {min === 60 ? '60m (1 Jam)' : `${min}m`}
                </button>
              ))}
              <Input
                type="number"
                min={5}
                max={360}
                value={quotaInput}
                onChange={(e) => setQuotaInput(Number(e.target.value))}
                className="h-9 w-24 text-xs"
              />
              <Button type="submit" size="sm" variant="emerald">
                Simpan
              </Button>
            </form>
          </div>
        </div>

        {/* Status Poin & Rank Anak */}
        <div className="bento-card p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Status Poin, XP &amp; Tier Rank Anak</h2>
              <p className="text-xs text-slate-500">
                Rincian akumulasi XP dari saldo, task, habit training, sholat 5 waktu, mengaji, jurnal harian, dan planner.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="destructive" onClick={resetSimulationZero}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Simulasi (0 Poin)
              </Button>
              <Button size="sm" variant="outline" onClick={openTierModal}>
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Atur 10 Tier Rank
              </Button>
            </div>
          </div>
          <div className="space-y-4">
            {childSummaries.map((c) => (
              <div key={c.member.id} className="space-y-3 rounded-2xl border border-slate-200/80 p-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <RankEmblem rank={c.rank} size="md" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-slate-900 dark:text-white">{c.member.name}</p>
                        <RankBadgePill rank={c.rank} />
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Total <strong>{c.rank.xp} XP</strong> ({c.rank.tier.minXp}–{c.rank.tier.maxXp ?? '∞'} XP)
                        {c.rank.nextTier ? ` · ${c.rank.xpToNext} XP lagi menuju ${c.rank.nextTier.name}` : ' · Tier Tertinggi'}
                      </p>
                    </div>
                  </div>
                  <Badge variant="emerald">{c.balance} poin</Badge>
                </div>

                <Progress value={c.rank.progressPercent} barClassName={`bg-gradient-to-r ${c.rank.tier.gradient}`} />
                <RankBreakdownGrid rank={c.rank} />
              </div>
            ))}
          </div>
        </div>

        <div className="bento-card space-y-4 p-5">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <KeyRound className="h-4 w-4 text-sky-600" />
                Nama Keluarga &amp; Kode Pairing
              </h2>
              <p className="mt-1 text-xs text-slate-500">Ubah nama keluarga dan bagikan kode ini saat memasangkan HP anak.</p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateFamilyName(familyNameInput);
              }}
              className="flex gap-2"
            >
              <Input
                value={familyNameInput}
                onChange={(e) => setFamilyNameInput(e.target.value)}
                placeholder="Nama Keluarga"
                required
              />
              <Button type="submit" size="sm" variant="emerald">
                Simpan
              </Button>
            </form>
            <div className="flex items-center gap-2">
              <div className="flex-1 rounded-xl border border-dashed border-sky-300 bg-sky-50 px-4 py-3 text-center text-xl font-bold tracking-widest text-sky-900 dark:border-sky-500/40 dark:bg-sky-500/10 dark:text-sky-200">
                {state.family.pairingCode}
              </div>
              <Button variant="outline" size="icon" onClick={handleCopy} title="Salin kode">
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <form onSubmit={handleAdjust} className="bento-card space-y-3 p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Shield className="h-4 w-4 text-emerald-600" />
              Koreksi Poin (Khusus Ortu Utama)
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {children.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} required />
            </div>
            <Input placeholder="Alasan wajib (dicatat di audit log)" value={note} onChange={(e) => setNote(e.target.value)} required />
            <Button type="submit" className="w-full">
              <Plus className="h-4 w-4" />
              Simpan Koreksi
            </Button>
          </form>
        </div>

        {/* Setelan Batas Waktu Layar Harian */}
        <div className="bento-card p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Clock className="h-4 w-4 text-emerald-600" />
                Setelan Batas Waktu Layar Harian
              </h2>
              <p className="text-xs text-slate-500">
                Default maksimal 60 menit (1 jam). Saat waktu habis, layar anak otomatis terblokir &amp; keluar paksa dikenai penalti XP/poin.
              </p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateScreenQuota(quotaInput);
              }}
              className="flex flex-wrap items-center gap-2"
            >
              {[30, 60, 90, 120].map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => {
                    setQuotaInput(min);
                    updateScreenQuota(min);
                  }}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    (state.screenQuotaMinutes ?? 60) === min
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {min === 60 ? '60m (1 Jam)' : `${min}m`}
                </button>
              ))}
              <Input
                type="number"
                min={5}
                max={360}
                value={quotaInput}
                onChange={(e) => setQuotaInput(Number(e.target.value))}
                className="h-9 w-24 text-xs"
              />
              <Button type="submit" size="sm" variant="emerald">
                Simpan
              </Button>
            </form>
          </div>
        </div>

        {/* Status Poin & Rank Anak */}
        <div className="bento-card p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Status Poin, XP &amp; Tier Rank Anak</h2>
              <p className="text-xs text-slate-500">
                Rincian akumulasi XP dari saldo, task, habit training, sholat 5 waktu, mengaji, jurnal harian, dan planner.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="destructive" onClick={resetSimulationZero}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Simulasi (0 Poin)
              </Button>
              <Button size="sm" variant="outline" onClick={openTierModal}>
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Atur 10 Tier Rank
              </Button>
            </div>
          </div>
          <div className="space-y-4">
            {childSummaries.map((c) => (
              <div key={c.member.id} className="space-y-3 rounded-2xl border border-slate-200/80 p-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <RankEmblem rank={c.rank} size="md" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-slate-900 dark:text-white">{c.member.name}</p>
                        <RankBadgePill rank={c.rank} />
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Total <strong>{c.rank.xp} XP</strong> ({c.rank.tier.minXp}–{c.rank.tier.maxXp ?? '∞'} XP)
                        {c.rank.nextTier ? ` · ${c.rank.xpToNext} XP lagi menuju ${c.rank.nextTier.name}` : ' · Tier Tertinggi'}
                      </p>
                    </div>
                  </div>
                  <Badge variant="emerald">{c.balance} poin</Badge>
                </div>

                <Progress value={c.rank.progressPercent} barClassName={`bg-gradient-to-r ${c.rank.tier.gradient}`} />
                <RankBreakdownGrid rank={c.rank} />
              </div>
            ))}
          </div>
        </div>

        <div className="bento-card p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Anggota Keluarga ({state.members.length})</h2>
              <p className="text-xs text-slate-500">Klik tombol Edit untuk mengganti nama, foto profil, email, atau PIN.</p>
            </div>
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <UserPlus className="h-4 w-4" />
              Tambah Anggota
            </Button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {state.members.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                <div className="flex min-w-0 items-center gap-3">
                  <MemberAvatar name={m.name} avatarColor={m.avatarColor} avatarUrl={m.avatarUrl} sizeClass="h-10 w-10 text-sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{m.name}</p>
                    <p className="truncate text-xs text-slate-500">{m.email ?? 'Login profil + PIN 6 digit'}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Badge variant={m.role === 'owner' ? 'default' : m.role === 'guardian' ? 'slate' : 'emerald'}>
                    {m.role}
                  </Badge>
                  <Button variant="ghost" size="icon" onClick={() => openEdit(m)} title={`Edit ${m.name}`}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  {m.role !== 'owner' && m.id !== currentUser?.id && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-rose-600 hover:text-rose-700"
                      onClick={() => setDeleting(m)}
                      title={`Hapus ${m.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Edit Anggota */}
      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogTitle>Edit Profil {editing?.role === 'child' ? 'Anak' : 'Ortu / Wali'}</DialogTitle>
          <DialogDescription>Perubahan nama dan foto profil langsung diperbarui di seluruh aplikasi.</DialogDescription>
          <form onSubmit={submitEdit} className="mt-4 space-y-4">
            {editing && (
              <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <MemberAvatar
                  name={editName || editing.name}
                  avatarColor={editing.avatarColor}
                  avatarUrl={editAvatarUrl ?? undefined}
                  sizeClass="h-14 w-14 text-lg"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    <Camera className="h-3.5 w-3.5" />
                    Pilih Foto
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => void handlePhotoChange(e)} />
                  </label>
                  {editAvatarUrl && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-rose-600 hover:text-rose-700"
                      onClick={() => setEditAvatarUrl(null)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus Foto
                    </Button>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Nama Tampilan</label>
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} required />
            </div>

            {editing && editing.role !== 'child' && (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Email Login</label>
                  <Input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    Kata Sandi Login (lihat atau ganti)
                  </label>
                  <div className="relative">
                    <Input
                      type={showEditPassword ? 'text' : 'password'}
                      value={editPassword}
                      onChange={(e) => setEditPassword(e.target.value)}
                      className="pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowEditPassword((v) => !v)}
                      aria-label={showEditPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      {showEditPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </>
            )}

            {editing && editing.role === 'child' && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">PIN 6 Digit Baru (kosongkan jika tidak diubah)</label>
                <Input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="••••••"
                  value={editPin}
                  onChange={(e) => setEditPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Batal</Button>
              <Button type="submit">Simpan Perubahan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Tambah Anggota */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogTitle>Tambah Anggota Keluarga</DialogTitle>
          <DialogDescription>Tambahkan akun Wali (Ibu/Kakek/Guru Ngaji) atau profil Anak baru.</DialogDescription>
          <form onSubmit={submitAdd} className="mt-4 space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Peran</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as Role)}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="child">Anak (PIN 6 digit)</option>
                <option value="guardian">Wali / Ibu (Email)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Nama</label>
              <Input placeholder="Contoh: Aisyah" value={newName} onChange={(e) => setNewName(e.target.value)} required />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {newRole === 'child' ? 'PIN 6 Digit' : 'Email Wali'}
              </label>
              <Input
                type={newRole === 'child' ? 'password' : 'email'}
                inputMode={newRole === 'child' ? 'numeric' : 'email'}
                maxLength={newRole === 'child' ? 6 : 120}
                value={newSecret}
                onChange={(e) => setNewSecret(newRole === 'child' ? e.target.value.replace(/\D/g, '').slice(0, 6) : e.target.value)}
                required
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Batal</Button>
              <Button type="submit" variant="emerald">Tambahkan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Konfirmasi Hapus Anggota */}
      <Dialog open={Boolean(deleting)} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogContent>
          <DialogTitle>Hapus Anggota Keluarga?</DialogTitle>
          <DialogDescription>
            Akun <strong>{deleting?.name}</strong> ({deleting?.role}) beserta data terkaitnya akan dihapus dari daftar keluarga ini.
          </DialogDescription>
          <div className="mt-4 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setDeleting(null)}>Batal</Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (deleting) deleteMember(deleting.id);
                setDeleting(null);
              }}
            >
              Ya, Hapus Anggota
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal Pengaturan 10 Tier Rank */}
      <Dialog open={tierModalOpen} onOpenChange={setTierModalOpen}>
        <DialogContent className="max-w-xl">
          <DialogTitle>Pengaturan 10 Tier Rank (Mobile Legends)</DialogTitle>
          <DialogDescription>
            Sesuaikan nama dan batas minimal XP untuk setiap tier (Warrior hingga Mythical Glory).
          </DialogDescription>
          <form onSubmit={submitTiers} className="mt-4 space-y-3">
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {draftTiers.map((t, idx) => {
                const preview = resolvedPreviewTiers.find((r) => r.id === t.id);
                return (
                  <div
                    key={t.id}
                    className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-200/80 p-2.5 dark:border-slate-800"
                  >
                    <div className="col-span-1 flex items-center justify-center">
                      <img
                        src={`/icons/ranks/${t.id}.png`}
                        alt={t.name}
                        className="h-7 w-7 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                      />
                    </div>
                    <div className="col-span-5">
                      <Input
                        value={t.name}
                        onChange={(e) =>
                          setDraftTiers((prev) => prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
                        }
                        required
                      />
                    </div>
                    <div className="col-span-3">
                      <Input
                        type="number"
                        min={idx === 0 ? 0 : 1}
                        disabled={idx === 0}
                        value={t.minXp}
                        onChange={(e) =>
                          setDraftTiers((prev) =>
                            prev.map((x, i) => (i === idx ? { ...x, minXp: Number(e.target.value) } : x)),
                          )
                        }
                        required
                      />
                    </div>
                    <div className="col-span-3 text-right text-[11px] font-medium text-slate-500">
                      {preview ? `${preview.minXp}–${preview.maxXp ?? '∞'} XP` : ''}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  resetRankTiers();
                  setTierModalOpen(false);
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Default
              </Button>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setTierModalOpen(false)}>Batal</Button>
                <Button type="submit">Simpan 10 Tier</Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </ParentShell>
  );
}
