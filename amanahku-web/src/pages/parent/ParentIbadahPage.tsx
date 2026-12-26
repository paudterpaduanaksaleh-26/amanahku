import { BookOpen, CheckCircle2, Flame, MapPin, MoonStar, RefreshCw, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { PrayerReminderCard } from '@/components/ibadah/PrayerReminderCard';
import { ParentShell } from '@/components/layout/ParentShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useAppData } from '@/lib/data/DataContext';
import type { PrayerName, PrayerStatus } from '@/lib/data/types';
import { searchPrayerCities, type PrayerCity } from '@/lib/prayer/api';

const PRAYERS: Array<{ key: PrayerName; label: string }> = [
  { key: 'subuh', label: 'Subuh' },
  { key: 'dzuhur', label: 'Dzuhur' },
  { key: 'ashar', label: 'Ashar' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isya', label: 'Isya' },
];

export function ParentIbadahPage() {
  const { state, childSummaries, setPrayerStatus, signQuranLog, syncPrayerTimes } = useAppData();
  const [syncing, setSyncing] = useState(false);
  const [cityDialogOpen, setCityDialogOpen] = useState(false);
  const [cityQuery, setCityQuery] = useState('');
  const [cityResults, setCityResults] = useState<PrayerCity[]>([]);
  const [searching, setSearching] = useState(false);

  const handleRefresh = async () => {
    setSyncing(true);
    await syncPrayerTimes();
    setSyncing(false);
  };

  const handleSearchCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cityQuery.trim().length < 3) {
      toast.warning('Ketik minimal 3 huruf nama kota/kabupaten.');
      return;
    }
    setSearching(true);
    try {
      const list = await searchPrayerCities(cityQuery);
      setCityResults(list);
      if (list.length === 0) toast.info('Kota/kabupaten tidak ditemukan.');
    } catch {
      toast.error('Gagal mencari kota. Periksa koneksi internet.');
    } finally {
      setSearching(false);
    }
  };

  const selectCity = async (city: PrayerCity) => {
    setCityDialogOpen(false);
    setSyncing(true);
    await syncPrayerTimes(city.id, city.lokasi);
    setSyncing(false);
  };

  return (
    <ParentShell
      title="Ibadah & Jadwal Sholat"
      subtitle={`${state.family.city} · Auto-update resmi Kemenag (tanpa CSV)`}
      actions={
        <Button asChild size="sm" variant="emerald">
          <Link to="/parent/quran">
            <BookOpen className="h-4 w-4" />
            Buka Al-Qur&apos;an
          </Link>
        </Button>
      }
    >
      <div className="space-y-5">
        <PrayerReminderCard />

        {/* Jadwal Hari Ini — Auto-Update Online */}
        <div className="bento-card p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <MoonStar className="h-4 w-4 text-amber-500" />
                Jadwal Sholat Resmi ({state.prayerTimes.date})
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Sumber: Bimas Islam Kemenag RI (via API myQuran v2)
                {state.prayerLastSyncedAt ? ` · Diperbarui ${state.prayerLastSyncedAt}` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="emerald">Auto-Update Online</Badge>
              <Button size="sm" variant="outline" onClick={() => setCityDialogOpen(true)}>
                <MapPin className="h-3.5 w-3.5" />
                Ganti Kota
              </Button>
              <Button size="sm" variant="outline" disabled={syncing} onClick={() => void handleRefresh()}>
                <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
                {syncing ? 'Memperbarui...' : 'Perbarui'}
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {PRAYERS.map((p) => (
              <div key={p.key} className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-800/50">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{p.label}</p>
                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{state.prayerTimes[p.key]}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Status per Anak */}
        <div className="grid gap-4 md:grid-cols-2">
          {childSummaries.map((c) => (
            <div key={c.member.id} className="bento-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 dark:text-white">{c.member.name}</h3>
                <Badge variant="amber">
                  <Flame className="h-3 w-3" />
                  Streak {c.prayerStreak}h
                </Badge>
              </div>
              <div className="space-y-2">
                {PRAYERS.map((p) => {
                  const st = c.prayerStatuses[p.key];
                  return (
                    <div key={p.key} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 p-2.5 dark:border-slate-800">
                      <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{p.label}</span>
                      <div className="flex flex-wrap gap-1">
                        {(['sudah', 'qadha', 'berhalangan', 'belum'] as PrayerStatus[]).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setPrayerStatus(c.member.id, p.key, opt)}
                            className={`rounded-lg px-2 py-1 text-[11px] font-medium capitalize transition ${
                              st === opt
                                ? 'bg-sky-600 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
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
            </div>
          ))}
        </div>

        {/* Paraf Mengaji */}
        <div className="bento-card p-5">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <BookOpen className="h-4 w-4 text-sky-600" />
            Catatan Mengaji &amp; Paraf Ortu
          </h2>
          <div className="space-y-2.5">
            {state.quranLogs.map((q) => (
              <div key={q.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {q.memberName} — {q.volumeOrSurah} ({q.startPos}–{q.endPos})
                  </p>
                  <p className="text-xs text-slate-500">{q.date} · Mode {q.mode}</p>
                </div>
                {q.signedBy ? (
                  <Badge variant="emerald">
                    <CheckCircle2 className="h-3 w-3" />
                    Diparaf {q.signedBy}
                  </Badge>
                ) : (
                  <Button size="sm" onClick={() => signQuranLog(q.id)}>Paraf Ortu</Button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Ganti Kota */}
      <Dialog open={cityDialogOpen} onOpenChange={setCityDialogOpen}>
        <DialogContent>
          <DialogTitle>Pilih Kota / Kabupaten Jadwal Sholat</DialogTitle>
          <DialogDescription>Data diambil otomatis dari jadwal resmi Kemenag RI.</DialogDescription>
          <form onSubmit={handleSearchCity} className="mt-4 flex gap-2">
            <Input
              placeholder="Contoh: Malang, Surabaya, Bandung"
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
            />
            <Button type="submit" disabled={searching}>
              <Search className="h-4 w-4" />
              Cari
            </Button>
          </form>
          <div className="mt-3 max-h-60 space-y-1.5 overflow-y-auto">
            {cityResults.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => void selectCity(c)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 text-left text-sm hover:bg-sky-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <span className="font-medium text-slate-900 dark:text-white">{c.lokasi}</span>
                <Badge variant="slate">ID {c.id}</Badge>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </ParentShell>
  );
}
