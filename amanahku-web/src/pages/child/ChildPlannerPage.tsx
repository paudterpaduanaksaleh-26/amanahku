import { MessageSquareHeart, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ChildShell } from '@/components/layout/ChildShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useAppData } from '@/lib/data/DataContext';
import type { AgendaStatus, PlannerBlock } from '@/lib/data/types';
import { todayIsoDate } from '@/lib/utils';

export function ChildPlannerPage() {
  const { state, currentUser, addPlannerBlock, updateAgendaResult, deletePlannerBlock } = useAppData();
  const me = currentUser ?? state.members.find((m) => m.role === 'child')!;
  const myBlocks = state.plannerBlocks.filter((b) => b.memberId === me.id);

  const [activity, setActivity] = useState('');
  const [category, setCategory] = useState<PlannerBlock['category']>('belajar');
  const [startTime, setStartTime] = useState('17:00');
  const [endTime, setEndTime] = useState('17:30');
  const [targetValue, setTargetValue] = useState('');
  const [targetUnit, setTargetUnit] = useState('');
  const [actualDrafts, setActualDrafts] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activity.trim()) return;
    const ok = addPlannerBlock({
      memberId: me.id,
      date: todayIsoDate(),
      startTime,
      endTime,
      activity: activity.trim(),
      category,
      targetValue: targetValue ? Number(targetValue) : undefined,
      targetUnit: targetUnit.trim() || undefined,
    });
    if (ok) {
      setActivity('');
      setTargetValue('');
      setTargetUnit('');
    }
  };

  return (
    <ChildShell title="Planner Hari Ini">
      <div className="space-y-4">
        <form onSubmit={submit} className="bento-card space-y-3 p-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Tambah Rencana (min. 3 blok = +10 poin)</h2>
          <Input placeholder="Kegiatanmu (mis. Baca buku cerita)" value={activity} onChange={(e) => setActivity(e.target.value)} required />
          <div className="grid grid-cols-3 gap-2">
            <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
            <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PlannerBlock['category'])}
              className="min-h-10 rounded-xl border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="belajar">Belajar</option>
              <option value="ibadah">Ibadah</option>
              <option value="olahraga">Olahraga</option>
              <option value="membaca">Membaca</option>
              <option value="lainnya">Lainnya</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input type="number" min={1} placeholder="Target angka (opsional)" value={targetValue} onChange={(e) => setTargetValue(e.target.value)} />
            <Input placeholder="Satuan (halaman / menit)" value={targetUnit} onChange={(e) => setTargetUnit(e.target.value)} />
          </div>
          <Button type="submit" className="w-full">
            <Plus className="h-4 w-4" />
            Tambahkan Blok
          </Button>
        </form>

        <div className="space-y-2.5">
          {myBlocks.map((b) => {
            const pct =
              b.status === 'direncanakan'
                ? 0
                : b.targetValue && b.actualValue !== undefined
                  ? Math.min(100, Math.round((b.actualValue / b.targetValue) * 100))
                  : b.status === 'selesai'
                    ? 100
                    : b.status === 'sebagian'
                      ? 50
                      : 0;
            const draftVal = actualDrafts[b.id] ?? (b.actualValue !== undefined ? String(b.actualValue) : '');

            return (
              <div key={b.id} className="bento-card space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{b.activity}</p>
                    <p className="text-xs text-slate-500">
                      {b.startTime}–{b.endTime} · {b.category}
                      {b.targetValue ? ` · Target ${b.targetValue} ${b.targetUnit ?? ''}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Badge variant={b.status === 'selesai' ? 'emerald' : b.status === 'sebagian' ? 'amber' : 'slate'}>
                      {b.status} ({pct}%)
                    </Badge>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-rose-600" onClick={() => deletePlannerBlock(b.id)} title="Hapus">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <Progress value={pct} barClassName={pct === 100 ? 'bg-emerald-600' : 'bg-sky-600'} />

                {b.parentComment && (
                  <p className="flex items-center gap-1.5 rounded-xl bg-sky-50 px-3 py-2 text-xs text-sky-900 dark:bg-sky-500/10 dark:text-sky-200">
                    <MessageSquareHeart className="h-3.5 w-3.5 shrink-0" />
                    Ortu: {b.parentComment}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-1.5">
                  {b.targetValue && (
                    <Input
                      type="number"
                      min={0}
                      placeholder={`Hasil (${b.targetUnit ?? ''})`}
                      value={draftVal}
                      onChange={(e) => setActualDrafts({ ...actualDrafts, [b.id]: e.target.value })}
                      className="h-9 w-28 text-xs"
                    />
                  )}
                  {(['selesai', 'sebagian', 'dilewati'] as AgendaStatus[]).map((st) => (
                    <Button
                      key={st}
                      size="sm"
                      variant={b.status === st ? 'default' : 'outline'}
                      className="capitalize"
                      onClick={() => updateAgendaResult(b.id, st, draftVal ? Number(draftVal) : undefined)}
                    >
                      {st}
                    </Button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ChildShell>
  );
}
