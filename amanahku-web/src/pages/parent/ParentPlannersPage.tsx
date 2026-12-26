import { MessageSquare, Send } from 'lucide-react';
import { useState } from 'react';
import { ParentShell } from '@/components/layout/ParentShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useAppData } from '@/lib/data/DataContext';

export function ParentPlannersPage() {
  const { state, children, commentPlannerBlock } = useAppData();
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  return (
    <ParentShell title="Planner Anak" subtitle="Pantau rencana harian, capaian hasil, dan beri komentar penyemangat">
      <div className="grid gap-4 md:grid-cols-2">
        {children.map((child) => {
          const blocks = state.plannerBlocks.filter((b) => b.memberId === child.id);
          return (
            <div key={child.id} className="bento-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{child.name}</h2>
                <Badge variant={blocks.length >= 3 ? 'emerald' : 'slate'}>{blocks.length} blok</Badge>
              </div>
              <div className="space-y-3">
                {blocks.map((b) => {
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
                  return (
                    <div key={b.id} className="space-y-2 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{b.activity}</p>
                          <p className="text-xs text-slate-500">
                            {b.startTime}–{b.endTime} · {b.category}
                            {b.targetValue ? ` · Target ${b.targetValue} ${b.targetUnit ?? ''}` : ''}
                            {b.actualValue !== undefined ? ` (Hasil: ${b.actualValue})` : ''}
                          </p>
                        </div>
                        <Badge variant={b.status === 'selesai' ? 'emerald' : b.status === 'sebagian' ? 'amber' : 'slate'}>
                          {b.status}
                        </Badge>
                      </div>
                      <Progress value={pct} barClassName={pct === 100 ? 'bg-emerald-600' : 'bg-sky-600'} />
                      {b.parentComment && (
                        <p className="flex items-center gap-1.5 text-xs text-sky-700 dark:text-sky-300">
                          <MessageSquare className="h-3 w-3" />
                          Komentar: {b.parentComment}
                        </p>
                      )}
                      <div className="flex gap-1.5 pt-1">
                        <Input
                          placeholder="Beri komentar ortu..."
                          value={drafts[b.id] ?? ''}
                          onChange={(e) => setDrafts({ ...drafts, [b.id]: e.target.value })}
                          className="h-8 text-xs"
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            commentPlannerBlock(b.id, drafts[b.id] ?? '');
                            setDrafts({ ...drafts, [b.id]: '' });
                          }}
                        >
                          <Send className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </ParentShell>
  );
}
