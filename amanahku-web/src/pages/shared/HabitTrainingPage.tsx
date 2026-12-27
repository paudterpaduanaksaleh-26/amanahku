import { Check, Clock, MoonStar, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ChildShell } from '@/components/layout/ChildShell';
import { ParentShell } from '@/components/layout/ParentShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useAppData } from '@/lib/data/DataContext';
import type { HabitItem, PrayerName } from '@/lib/data/types';
import { cn, todayIsoDate } from '@/lib/utils';

const PRAYER_OPTIONS: Array<{ value: '' | PrayerName; label: string }> = [
  { value: '', label: 'Tidak terhubung sholat (jam manual)' },
  { value: 'subuh', label: 'Terhubung Sholat Subuh' },
  { value: 'dzuhur', label: 'Terhubung Sholat Dzuhur' },
  { value: 'ashar', label: 'Terhubung Sholat Ashar' },
  { value: 'maghrib', label: 'Terhubung Sholat Maghrib' },
  { value: 'isya', label: 'Terhubung Sholat Isya' },
];

const DAY_NAMES = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];

function getWeekDays(): Array<{ iso: string; dayLabel: string; dayNum: number }> {
  const today = new Date();
  const currentDay = today.getDay(); // 0=Sun..6=Sat
  const start = new Date(today);
  start.setDate(today.getDate() - currentDay);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { iso, dayLabel: DAY_NAMES[i], dayNum: d.getDate() };
  });
}

export function HabitTrainingPage({ mode }: { mode: 'parent' | 'child' }) {
  const { state, currentUser, children, childSummaries, toggleHabit, addHabit, updateHabit, deleteHabit } = useAppData();
  const [selectedChildId, setSelectedChildId] = useState<string>(
    mode === 'child' ? (currentUser?.id ?? children[0]?.id ?? '') : (children[0]?.id ?? ''),
  );
  const [selectedDate, setSelectedDate] = useState<string>(todayIsoDate());

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HabitItem | null>(null);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('06:00');
  const [stars, setStars] = useState(1);
  const [linkedPrayer, setLinkedPrayer] = useState<'' | PrayerName>('');

  const weekDays = useMemo(() => getWeekDays(), []);
  const activeChildId = mode === 'child' ? (currentUser?.id ?? selectedChildId) : selectedChildId;
  const childHeroGradient =
    mode === 'child'
      ? (childSummaries.find((c) => c.member.id === activeChildId)?.rank.tier.heroGradient ??
        'from-emerald-600 via-emerald-700 to-teal-900')
      : undefined;
  const isChild = mode === 'child';

  const habits = useMemo(() => {
    return state.habits
      .filter((h) => h.memberId === activeChildId)
      .map((h) => ({
        ...h,
        effectiveTime: h.linkedPrayer ? state.prayerTimes[h.linkedPrayer] : h.time,
      }))
      .sort((a, b) => a.effectiveTime.localeCompare(b.effectiveTime));
  }, [state.habits, state.prayerTimes, activeChildId]);

  const completedCount = habits.filter((h) => h.completedDates.includes(selectedDate)).length;
  const totalStarsEarned = habits
    .filter((h) => h.completedDates.includes(selectedDate))
    .reduce((acc, h) => acc + h.stars, 0);
  const progressPct = habits.length > 0 ? Math.round((completedCount / habits.length) * 100) : 0;

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setTime('06:00');
    setStars(1);
    setLinkedPrayer('');
    setModalOpen(true);
  };

  const openEdit = (h: HabitItem) => {
    setEditing(h);
    setTitle(h.title);
    setTime(h.time);
    setStars(h.stars);
    setLinkedPrayer(h.linkedPrayer ?? '');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const lp = linkedPrayer || undefined;
    const effectiveTime = lp ? state.prayerTimes[lp] : time;

    if (editing) {
      updateHabit(editing.id, { title, time: effectiveTime, stars, linkedPrayer: lp });
    } else {
      addHabit(activeChildId, title, effectiveTime, stars, lp);
    }
    setModalOpen(false);
  };

  const content = (
    <div className="space-y-4">
      {mode === 'parent' && children.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {children.map((c) => (
              <Button
                key={c.id}
                size="sm"
                variant={activeChildId === c.id ? 'default' : 'outline'}
                onClick={() => setSelectedChildId(c.id)}
              >
                {c.name}
              </Button>
            ))}
          </div>
          <Button size="sm" variant="emerald" onClick={openAdd}>
            <Plus className="h-4 w-4" />
            Tambah Habit
          </Button>
        </div>
      )}

      {/* Weekly Strip + Star Summary */}
      <div
        className={cn(
          'space-y-4 p-4 md:p-5',
          isChild ? 'rounded-3xl bg-[#FFF9ED] text-slate-900 shadow-xl shadow-black/15' : 'bento-card',
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className={cn('text-base font-bold', isChild ? 'text-slate-900' : 'text-slate-900 dark:text-white')}>
              To-Do List Harian &amp; Sholat 5 Waktu
            </h2>
            <p className="text-xs text-slate-500">
              {completedCount}/{habits.length} kebiasaan selesai · Terhubung jadwal sholat {state.family.city}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="amber">
              <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
              {totalStarsEarned} Bintang
            </Badge>
            {mode === 'child' && (
              <Button size="sm" variant="outline" className="rounded-full" onClick={openAdd}>
                <Plus className="h-3.5 w-3.5" />
                Tambah
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {weekDays.map((d) => {
            const active = d.iso === selectedDate;
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => setSelectedDate(d.iso)}
                className={cn(
                  'flex flex-col items-center rounded-2xl py-2 text-center transition',
                  active
                    ? isChild
                      ? 'bg-indigo-950 text-white shadow-md'
                      : 'bg-emerald-600 text-white shadow-xs'
                    : isChild
                      ? 'bg-amber-100/60 text-slate-700 hover:bg-amber-100'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800/60 dark:text-slate-300',
                )}
              >
                <span className="text-[10px] font-semibold">{d.dayLabel}</span>
                <span className="mt-0.5 text-sm font-bold">{d.dayNum}</span>
              </button>
            );
          })}
        </div>

        <Progress value={progressPct} barClassName={isChild ? 'bg-indigo-950' : 'bg-emerald-600'} />
      </div>

      {/* Habit Timeline List */}
      <div className="space-y-2.5">
        {habits.length === 0 ? (
          <div
            className={cn(
              'p-8 text-center text-sm text-slate-500',
              isChild ? 'rounded-3xl bg-[#FFF9ED]' : 'bento-card',
            )}
          >
            Belum ada daftar habit harian. Klik Tambah untuk membuat rutinitas pagi hingga malam.
          </div>
        ) : (
          habits.map((h) => {
            const done = h.completedDates.includes(selectedDate);
            return (
              <div
                key={h.id}
                className={cn(
                  'flex items-center justify-between gap-3 p-3.5 transition',
                  isChild
                    ? done
                      ? 'rounded-2xl bg-[#FFF9ED]/85 text-slate-900 shadow-md ring-2 ring-emerald-400/60'
                      : 'rounded-2xl bg-[#FFF9ED] text-slate-900 shadow-md'
                    : cn(
                        'bento-card',
                        done && 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-500/30 dark:bg-emerald-500/5',
                      ),
                )}
              >
                <button
                  type="button"
                  onClick={() => toggleHabit(h.id, selectedDate)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition',
                      done
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900',
                    )}
                  >
                    {done && <Check className="h-4 w-4" />}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 font-medium text-sky-700 dark:text-sky-300">
                        <Clock className="h-3 w-3" />
                        Pukul {h.effectiveTime} WIB
                      </span>
                      {h.linkedPrayer && (
                        <Badge variant="default" className="py-0 text-[10px] capitalize">
                          <MoonStar className="h-2.5 w-2.5" />
                          Sholat {h.linkedPrayer}
                        </Badge>
                      )}
                    </div>
                    <p
                      className={cn(
                        'mt-0.5 truncate text-sm font-semibold',
                        done ? 'text-slate-500 line-through dark:text-slate-400' : 'text-slate-900 dark:text-white',
                      )}
                    >
                      {h.title}
                    </p>
                  </div>
                </button>

                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                    {h.stars}
                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                  </span>

                  {mode === 'parent' && (
                    <>
                      <Button size="icon" variant="ghost" onClick={() => openEdit(h)} title="Edit habit">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => deleteHabit(h.id)} title="Hapus habit">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Tambah / Edit Habit */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogTitle>{editing ? 'Edit Habit Harian' : 'Tambah Habit Baru'}</DialogTitle>
          <DialogDescription>
            Susun kebiasaan harian mulai dari bangun pagi dan sambungkan ke jadwal sholat 5 waktu.
          </DialogDescription>
          <form onSubmit={handleSave} className="mt-4 space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Nama Kebiasaan</label>
              <Input
                placeholder="Contoh: Sikat gigi / Sholat Subuh"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Hubungkan ke Jadwal Sholat</label>
              <select
                value={linkedPrayer}
                onChange={(e) => setLinkedPrayer(e.target.value as '' | PrayerName)}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {PRAYER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {!linkedPrayer && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Jam</label>
                  <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
                </div>
              )}
              <div className={cn('space-y-1', linkedPrayer && 'col-span-2')}>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Bintang Apresiasi</label>
                <Input type="number" min={1} max={10} value={stars} onChange={(e) => setStars(Number(e.target.value))} required />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Batal</Button>
              <Button type="submit" variant="emerald">Simpan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );

  if (mode === 'parent') {
    return (
      <ParentShell
        title="Habit Training"
        subtitle="Kelola to-do list harian anak mulai bangun pagi hingga sholat 5 waktu"
      >
        {content}
      </ParentShell>
    );
  }

  return <ChildShell title="Habit Training" heroGradient={childHeroGradient}>{content}</ChildShell>;
}
