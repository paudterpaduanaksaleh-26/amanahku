import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ParentShell } from '@/components/layout/ParentShell';
import { RankBadgePill } from '@/components/rank/RankBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppData } from '@/lib/data/DataContext';

const PRESET_VIOLATIONS = [
  { title: 'Melihat YouTube / main HP terlalu lama', xp: 30, pts: 10 },
  { title: 'Kotak bekal ketinggalan di sekolah', xp: 20, pts: 5 },
  { title: 'Baju / seragam tidak rapi', xp: 15, pts: 0 },
  { title: 'Terlambat bangun / menunda sholat', xp: 25, pts: 5 },
  { title: 'Tidak membereskan barang setelah dipakai', xp: 15, pts: 0 },
];

export function ParentViolationsPage() {
  const { state, children, childSummaries, recordViolation, deleteViolation } = useAppData();
  const [memberId, setMemberId] = useState(children[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [xpPenalty, setXpPenalty] = useState(20);
  const [pointsPenalty, setPointsPenalty] = useState(0);
  const [note, setNote] = useState('');

  const applyPreset = (p: (typeof PRESET_VIOLATIONS)[number]) => {
    setTitle(p.title);
    setXpPenalty(p.xp);
    setPointsPenalty(p.pts);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberId || !title.trim()) return;
    recordViolation(memberId, title, xpPenalty, pointsPenalty, note);
    setTitle('');
    setNote('');
  };

  return (
    <ParentShell
      title="Pelanggaran & Penalti XP"
      subtitle="Catat temuan pelanggaran agar anak belajar disiplin (mengurangi XP rank & opsional poin)"
    >
      <div className="space-y-5">
        <div className="grid gap-5 lg:grid-cols-12">
          <form onSubmit={handleSubmit} className="bento-card space-y-4 p-5 lg:col-span-5">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <AlertTriangle className="h-4 w-4 text-rose-600" />
                Catat Temuan Pelanggaran
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">Pilih cepat di bawah atau tulis temuan lain secara manual.</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PRESET_VIOLATIONS.map((p) => (
                <button
                  key={p.title}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-[11px] font-medium text-slate-700 hover:border-rose-300 hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {p.title} (-{p.xp} XP)
                </button>
              ))}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Anak</label>
              <select
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {children.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Temuan Pelanggaran</label>
              <Input
                placeholder="Contoh: Kotak bekal ketinggalan di sekolah"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Kurangi XP Rank</label>
                <Input
                  type="number"
                  min={0}
                  max={500}
                  value={xpPenalty}
                  onChange={(e) => setXpPenalty(Number(e.target.value))}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Potong Poin (Opsional)</label>
                <Input
                  type="number"
                  min={0}
                  max={500}
                  value={pointsPenalty}
                  onChange={(e) => setPointsPenalty(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Catatan / Pengingat</label>
              <Input
                placeholder="Contoh: Besok siapkan tas & bekal lebih awal ya"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <Button type="submit" variant="destructive" className="w-full">
              <Plus className="h-4 w-4" />
              Catat Pelanggaran
            </Button>
          </form>

          <div className="space-y-4 lg:col-span-7">
            {/* Ringkasan Rank & Pelanggaran Anak */}
            <div className="grid gap-3 sm:grid-cols-2">
              {childSummaries.map((c) => (
                <div key={c.member.id} className="bento-card p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-slate-900 dark:text-white">{c.member.name}</p>
                    <RankBadgePill rank={c.rank} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {c.rank.xp} XP · {c.balance} poin ·{' '}
                    <span className="font-medium text-rose-600">
                      {c.rank.breakdown.violationCount} pelanggaran (-{c.rank.breakdown.violationPenaltyXp} XP)
                    </span>
                  </p>
                </div>
              ))}
            </div>

            {/* Riwayat Pelanggaran */}
            <div className="bento-card p-5">
              <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
                Riwayat Pelanggaran ({state.violations.length})
              </h2>
              {state.violations.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500 dark:bg-slate-800/40">
                  Belum ada catatan pelanggaran. Alhamdulillah!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {state.violations.map((v) => (
                    <div key={v.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200/70 bg-rose-50/30 p-3.5 dark:border-rose-500/20 dark:bg-rose-500/5">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{v.title}</p>
                        <p className="text-xs text-slate-500">
                          {v.memberName} · {v.date} · Dicatat {v.recordedBy}
                        </p>
                        {v.note && <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{v.note}</p>}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="rose">-{v.xpPenalty} XP</Badge>
                        {v.pointsPenalty > 0 && <Badge variant="amber">-{v.pointsPenalty} poin</Badge>}
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-slate-500 hover:text-rose-600"
                          onClick={() => deleteViolation(v.id)}
                          title="Hapus & pulihkan XP/poin"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ParentShell>
  );
}
