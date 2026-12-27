import { BookHeart, CheckCircle2, GraduationCap, MessageSquareHeart, Send, Trophy } from 'lucide-react';
import { useState } from 'react';
import { ChildShell } from '@/components/layout/ChildShell';
import { ParentShell } from '@/components/layout/ParentShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppData } from '@/lib/data/DataContext';
import { todayIsoDate } from '@/lib/utils';

export function JournalPage({ mode }: { mode: 'parent' | 'child' }) {
  const { state, currentUser, children, childSummaries, submitJournal, reviewJournal } = useAppData();
  const me = currentUser ?? children[0];
  const isChild = mode === 'child';
  const childHeroGradient = isChild
    ? (childSummaries.find((c) => c.member.id === me?.id)?.rank.tier.heroGradient ??
      'from-emerald-600 via-emerald-700 to-teal-900')
    : undefined;

  const [filterChildId, setFilterChildId] = useState<string>('all');
  const [activities, setActivities] = useState('');
  const [schoolLearnings, setSchoolLearnings] = useState('');
  const [schoolChallenges, setSchoolChallenges] = useState('');

  const [comments, setComments] = useState<Record<string, string>>({});
  const [rewards, setRewards] = useState<Record<string, number>>({});

  const visibleJournals = state.journals.filter((j) => {
    if (mode === 'child') return j.memberId === me?.id;
    return filterChildId === 'all' || j.memberId === filterChildId;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!me || !activities.trim() || !schoolLearnings.trim()) return;
    submitJournal(me.id, todayIsoDate(), activities, schoolLearnings, schoolChallenges);
    setActivities('');
    setSchoolLearnings('');
    setSchoolChallenges('');
  };

  const content = (
    <div className="space-y-5">
      {mode === 'child' && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl bg-[#FFF9ED] p-5 text-slate-900 shadow-xl shadow-black/15">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <BookHeart className="h-4 w-4 text-rose-600" />
              Cerita Jurnal Hari Ini ({todayIsoDate()})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Ceritakan aktivitasmu dan pelajaran sekolah hari ini. Orangtua akan membaca dan memberi apresiasi poin!
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">Aktivitas Hari Ini</label>
            <textarea
              rows={2}
              placeholder="Apa saja kegiatanmu dari pagi sampai sore?"
              className="w-full rounded-2xl border border-amber-200/80 bg-white p-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-950/30"
              value={activities}
              onChange={(e) => setActivities(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">Apa yang Didapat di Sekolah Hari Ini?</label>
            <textarea
              rows={2}
              placeholder="Pelajaran baru, nilai bagus, atau pengalaman seru di kelas..."
              className="w-full rounded-2xl border border-amber-200/80 bg-white p-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-950/30"
              value={schoolLearnings}
              onChange={(e) => setSchoolLearnings(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">Kendala di Sekolah (jika ada)</label>
            <textarea
              rows={2}
              placeholder="Materi yang masih sulit atau hal yang ingin dibantu Ayah/Bunda..."
              className="w-full rounded-2xl border border-amber-200/80 bg-white p-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-950/30"
              value={schoolChallenges}
              onChange={(e) => setSchoolChallenges(e.target.value)}
            />
          </div>

          <Button type="submit" className="w-full rounded-2xl bg-indigo-950 text-white hover:bg-indigo-900" size="lg">
            <Send className="h-4 w-4" />
            Kirim Jurnal ke Orangtua
          </Button>
        </form>
      )}

      {mode === 'parent' && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={filterChildId === 'all' ? 'default' : 'outline'} onClick={() => setFilterChildId('all')}>
            Semua Anak
          </Button>
          {children.map((c) => (
            <Button
              key={c.id}
              size="sm"
              variant={filterChildId === c.id ? 'default' : 'outline'}
              onClick={() => setFilterChildId(c.id)}
            >
              {c.name}
            </Button>
          ))}
        </div>
      )}

      <div className="space-y-3">
        {visibleJournals.length === 0 ? (
          <div className={isChild ? 'rounded-3xl bg-[#FFF9ED] p-8 text-center text-sm text-slate-500' : 'bento-card p-8 text-center text-sm text-slate-500'}>
            Belum ada jurnal harian yang dikirim.
          </div>
        ) : (
          visibleJournals.map((j) => (
            <div
              key={j.id}
              className={
                isChild
                  ? 'space-y-3 rounded-3xl bg-[#FFF9ED] p-5 text-slate-900 shadow-lg shadow-black/10'
                  : 'bento-card space-y-3 p-5'
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{j.memberName}</h3>
                  <p className="text-xs text-slate-500">{j.date}</p>
                </div>
                {j.status === 'reviewed' ? (
                  <Badge variant="emerald">
                    <CheckCircle2 className="h-3 w-3" />
                    Direview {j.reviewedBy} · +{j.rewardPoints ?? 0} poin
                  </Badge>
                ) : (
                  <Badge variant="amber">Menunggu Review Ortu</Badge>
                )}
              </div>

              <div className="space-y-2 text-sm">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                  <p className="text-xs font-semibold text-slate-500">Aktivitas Harian</p>
                  <p className="mt-0.5 text-slate-800 dark:text-slate-100">{j.activities}</p>
                </div>
                <div className="rounded-xl bg-sky-50/70 p-3 dark:bg-sky-500/10">
                  <p className="flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-300">
                    <GraduationCap className="h-3.5 w-3.5" />
                    Didapat di Sekolah
                  </p>
                  <p className="mt-0.5 text-slate-800 dark:text-slate-100">{j.schoolLearnings}</p>
                </div>
                {j.schoolChallenges && (
                  <div className="rounded-xl bg-amber-50/70 p-3 dark:bg-amber-500/10">
                    <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">Kendala di Sekolah</p>
                    <p className="mt-0.5 text-slate-800 dark:text-slate-100">{j.schoolChallenges}</p>
                  </div>
                )}
              </div>

              {j.status === 'reviewed' && j.parentComment && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-sm dark:border-emerald-500/30 dark:bg-emerald-500/5">
                  <MessageSquareHeart className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Catatan {j.reviewedBy}</p>
                    <p className="text-slate-700 dark:text-slate-200">{j.parentComment}</p>
                  </div>
                </div>
              )}

              {mode === 'parent' && j.status === 'submitted' && (
                <div className="space-y-2.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <Input
                    placeholder="Tulis tanggapan / semangat untuk anak..."
                    value={comments[j.id] ?? ''}
                    onChange={(e) => setComments({ ...comments, [j.id]: e.target.value })}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <Trophy className="h-4 w-4 text-emerald-600" />
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={rewards[j.id] ?? 15}
                        onChange={(e) => setRewards({ ...rewards, [j.id]: Number(e.target.value) })}
                        className="h-9 w-24 text-xs"
                      />
                      <span className="text-xs text-slate-500">poin reward</span>
                    </div>
                    <Button
                      size="sm"
                      variant="emerald"
                      onClick={() => reviewJournal(j.id, comments[j.id] ?? '', rewards[j.id] ?? 15)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Review &amp; Beri Poin
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );

  if (mode === 'parent') {
    return (
      <ParentShell
        title="Jurnal Harian Anak"
        subtitle="Baca cerita aktivitas & kendala sekolah anak, lalu beri review dan point reward"
      >
        {content}
      </ParentShell>
    );
  }

  return (
    <ChildShell title="Jurnal Harian" heroGradient={childHeroGradient}>
      {content}
    </ChildShell>
  );
}
