import { BookOpen, CheckCircle2, Flame, MoonStar, Plus, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PrayerReminderCard } from '@/components/ibadah/PrayerReminderCard';
import { ChildShell } from '@/components/layout/ChildShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppData } from '@/lib/data/DataContext';
import type { PrayerName, PrayerStatus } from '@/lib/data/types';
import { fetchSurahList, OFFLINE_SURAH_LIST, type SurahMeta } from '@/lib/quran/api';
import { todayIsoDate } from '@/lib/utils';

const PRAYERS: Array<{ key: PrayerName; label: string }> = [
  { key: 'subuh', label: 'Subuh' },
  { key: 'dzuhur', label: 'Dzuhur' },
  { key: 'ashar', label: 'Ashar' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isya', label: 'Isya' },
];

export function ChildIbadahPage() {
  const { state, currentUser, childSummaries, setPrayerStatus, addQuranLog } = useAppData();
  const me = currentUser ?? state.members.find((m) => m.role === 'child')!;
  const summary = childSummaries.find((c) => c.member.id === me.id);

  const today = todayIsoDate();
  const myLogs = state.prayerLogs.filter((l) => l.memberId === me.id && l.date === today);
  const myQuranLogs = state.quranLogs.filter((q) => q.memberId === me.id);

  const [ngajiMode, setNgajiMode] = useState<'iqra' | 'quran'>('iqra');
  const [ngajiRef, setNgajiRef] = useState('Jilid 4');
  const [surahs, setSurahs] = useState<SurahMeta[]>(OFFLINE_SURAH_LIST);
  const [startPos, setStartPos] = useState(1);
  const [endPos, setEndPos] = useState(3);

  useEffect(() => {
    let active = true;
    void fetchSurahList().then((list) => {
      if (active && list.length > 0) {
        setSurahs(list);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const selectedSurah = ngajiMode === 'quran' ? surahs.find((s) => s.englishName === ngajiRef) : undefined;
  const maxEndPos = ngajiMode === 'quran' ? (selectedSurah?.numberOfAyahs ?? 286) : 100;

  const handleNgajiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ngajiRef.trim()) return;
    addQuranLog(me.id, ngajiMode, ngajiRef.trim(), Number(startPos) || 1, Number(endPos) || 1);
  };

  const heroGradient = summary?.rank.tier.heroGradient ?? 'from-emerald-600 via-emerald-700 to-teal-900';

  return (
    <ChildShell title="Ibadah Harian" heroGradient={heroGradient}>
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-3xl bg-[#FFF9ED] p-4 text-slate-900 shadow-xl shadow-black/15">
          <div className="flex items-center gap-2.5">
            <MoonStar className="h-5 w-5 text-amber-500" />
            <div>
              <p className="text-sm font-bold text-slate-900">Sholat 5 Waktu</p>
              <p className="text-xs text-slate-500">{state.family.city}</p>
            </div>
          </div>
          <Badge variant="amber">
            <Flame className="h-3 w-3" />
            {summary?.prayerStreak ?? 0} hari
          </Badge>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-gradient-to-r from-amber-400 to-orange-400 p-4 text-slate-950 shadow-lg shadow-black/15">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-slate-900" />
            <div>
              <p className="text-sm font-bold text-slate-950">Al-Qur&apos;an Utsmani &amp; Terjemahan</p>
              <p className="text-xs text-slate-900/80">114 surah lengkap + lafadz Latin</p>
            </div>
          </div>
          <Button asChild size="sm" className="rounded-full bg-indigo-950 text-white hover:bg-indigo-900">
            <Link to="/child/quran">Baca Al-Qur&apos;an</Link>
          </Button>
        </div>

        <PrayerReminderCard compact />

        {/* Sholat 5 Waktu + Berjamaah */}
        <div className="space-y-2.5">
          {PRAYERS.map((p) => {
            const log = myLogs.find((l) => l.prayer === p.key);
            const st = summary?.prayerStatuses[p.key] ?? 'belum';
            const jamaah = log?.congregation ?? false;
            return (
              <div key={p.key} className="space-y-2.5 rounded-3xl bg-[#FFF9ED] p-4 text-slate-900 shadow-lg shadow-black/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-slate-900">
                    {p.label} <span className="text-sky-700">{state.prayerTimes[p.key]}</span>
                  </p>
                  <div className="flex items-center gap-1.5">
                    {st !== 'berhalangan' && (
                      <button
                        type="button"
                        onClick={() => setPrayerStatus(me.id, p.key, st, !jamaah)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                          jamaah
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        <Users className="h-3 w-3" />
                        Jamaah
                      </button>
                    )}
                    <Badge variant={st === 'sudah' ? 'emerald' : st === 'qadha' ? 'amber' : 'slate'}>{st}</Badge>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['sudah', 'qadha', 'berhalangan', 'belum'] as PrayerStatus[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setPrayerStatus(me.id, p.key, opt, jamaah)}
                      className={`min-h-10 rounded-xl text-xs font-medium capitalize transition ${
                        st === opt
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Catat Mengaji Iqra / Al-Qur'an */}
        <form onSubmit={handleNgajiSubmit} className="bento-card space-y-3 p-4">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <BookOpen className="h-4 w-4 text-sky-600" />
            Catat Mengaji (Iqra / Al-Qur&apos;an)
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={ngajiMode}
              onChange={(e) => {
                const m = e.target.value as 'iqra' | 'quran';
                setNgajiMode(m);
                setNgajiRef(m === 'iqra' ? 'Jilid 4' : (surahs[0]?.englishName ?? 'Al-Faatiha'));
              }}
              className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="iqra">Iqra (Jilid 1–6)</option>
              <option value="quran">Al-Qur&apos;an (114 Surah)</option>
            </select>
            {ngajiMode === 'iqra' ? (
              <select
                value={ngajiRef}
                onChange={(e) => setNgajiRef(e.target.value)}
                className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {[1, 2, 3, 4, 5, 6].map((j) => (
                  <option key={j} value={`Jilid ${j}`}>Jilid {j}</option>
                ))}
              </select>
            ) : (
              <select
                value={ngajiRef}
                onChange={(e) => {
                  const name = e.target.value;
                  setNgajiRef(name);
                  const found = surahs.find((s) => s.englishName === name);
                  if (found && endPos > found.numberOfAyahs) {
                    setEndPos(found.numberOfAyahs);
                  }
                }}
                className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {surahs.map((s) => (
                  <option key={s.number} value={s.englishName}>
                    {s.number}. {s.englishName} ({s.numberOfAyahs} ayat)
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              min={1}
              max={maxEndPos}
              placeholder={ngajiMode === 'iqra' ? 'Hal. awal' : 'Ayat awal'}
              value={startPos}
              onChange={(e) => setStartPos(Number(e.target.value))}
              required
            />
            <Input
              type="number"
              min={1}
              max={maxEndPos}
              placeholder={ngajiMode === 'iqra' ? 'Hal. akhir' : 'Ayat akhir'}
              value={endPos}
              onChange={(e) => setEndPos(Number(e.target.value))}
              required
            />
          </div>
          <Button type="submit" className="w-full">
            <Plus className="h-4 w-4" />
            Simpan Bacaan Ngaji
          </Button>

          {myQuranLogs.length > 0 && (
            <div className="space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
              {myQuranLogs.slice(0, 4).map((q) => (
                <div key={q.id} className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {q.volumeOrSurah} ({q.startPos}–{q.endPos})
                  </span>
                  {q.signedBy ? (
                    <Badge variant="emerald">
                      <CheckCircle2 className="h-3 w-3" />
                      {q.signedBy}
                    </Badge>
                  ) : (
                    <Badge variant="slate">Belum diparaf</Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </form>
      </div>
    </ChildShell>
  );
}
