import { CheckCircle2, FileSignature, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ParentShell } from '@/components/layout/ParentShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useAppData } from '@/lib/data/DataContext';

export function ParentAgreementsPage() {
  const { state, currentUser, signAgreement, updateAgreementRules } = useAppData();
  const signedSet = new Set(state.agreement.signedMemberIds);
  const mySigned = currentUser ? signedSet.has(currentUser.id) : false;

  const [editOpen, setEditOpen] = useState(false);
  const [draftRules, setDraftRules] = useState<string[]>(state.agreement.rules);
  const [newRuleText, setNewRuleText] = useState('');

  const openEditor = () => {
    setDraftRules([...state.agreement.rules]);
    setNewRuleText('');
    setEditOpen(true);
  };

  const handleAddDraftRule = () => {
    if (!newRuleText.trim()) return;
    setDraftRules((prev) => [...prev, newRuleText.trim()]);
    setNewRuleText('');
  };

  const handleUpdateDraftRule = (idx: number, val: string) => {
    setDraftRules((prev) => prev.map((r, i) => (i === idx ? val : r)));
  };

  const handleRemoveDraftRule = (idx: number) => {
    setDraftRules((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveRules = (e: React.FormEvent) => {
    e.preventDefault();
    updateAgreementRules(draftRules);
    setEditOpen(false);
  };

  const handleQuickAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleText.trim()) return;
    updateAgreementRules([...state.agreement.rules, newRuleText.trim()]);
    setNewRuleText('');
  };

  return (
    <ParentShell
      title="Kesepakatan Keluarga"
      subtitle={`Versi aktif v${state.agreement.version} · Diperbarui ${state.agreement.updatedAt}`}
      actions={
        <Button size="sm" variant="outline" onClick={openEditor}>
          <Pencil className="h-3.5 w-3.5" />
          Edit Semua Aturan
        </Button>
      }
    >
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="bento-card space-y-5 p-6 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <FileSignature className="h-5 w-5 text-sky-600" />
              Aturan yang Disepakati Bersama
            </h2>
            <Badge variant="default">v{state.agreement.version}</Badge>
          </div>

          <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
            {state.agreement.rules.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[11px] font-bold text-white">
                  {idx + 1}
                </span>
                <span className="flex-1">{rule}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2">
            {state.members.map((m) => (
              <Badge key={m.id} variant={signedSet.has(m.id) ? 'emerald' : 'slate'}>
                {signedSet.has(m.id) && <CheckCircle2 className="h-3 w-3" />}
                {m.name}: {signedSet.has(m.id) ? 'Setuju' : 'Belum'}
              </Badge>
            ))}
          </div>

          {!mySigned && currentUser && (
            <Button variant="emerald" onClick={() => signAgreement(currentUser.id)}>
              Saya Setuju &amp; Tandatangani
            </Button>
          )}
        </div>

        <form onSubmit={handleQuickAddRule} className="bento-card h-fit space-y-3 p-5 lg:col-span-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Tambah Poin Kesepakatan</h3>
          <p className="text-xs text-slate-500">
            Menambah atau mengubah poin otomatis membuat versi kesepakatan baru agar disetujui bersama lagi.
          </p>
          <Input
            placeholder="Tulis aturan baru..."
            value={newRuleText}
            onChange={(e) => setNewRuleText(e.target.value)}
            required
          />
          <Button type="submit" className="w-full">
            <Plus className="h-4 w-4" />
            Tambah Kesepakatan
          </Button>
        </form>
      </div>

      {/* Modal Edit Semua Poin Kesepakatan */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogTitle>Edit Kesepakatan Keluarga</DialogTitle>
          <DialogDescription>Ubah, hapus, atau tambahkan poin aturan, lalu simpan sebagai versi baru.</DialogDescription>
          <form onSubmit={handleSaveRules} className="mt-4 space-y-3">
            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {draftRules.map((rule, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-5 text-center text-xs font-bold text-slate-400">{idx + 1}.</span>
                  <Input
                    value={rule}
                    onChange={(e) => handleUpdateDraftRule(idx, e.target.value)}
                    required
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="shrink-0 text-rose-600"
                    onClick={() => handleRemoveDraftRule(idx)}
                    disabled={draftRules.length <= 1}
                    title="Hapus poin"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <Input
                placeholder="Tambah poin baru..."
                value={newRuleText}
                onChange={(e) => setNewRuleText(e.target.value)}
              />
              <Button type="button" variant="outline" onClick={handleAddDraftRule}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>Batal</Button>
              <Button type="submit">Simpan Versi Baru</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </ParentShell>
  );
}
