import { BookmarkCheck, BookOpen, Languages, Loader2, Minus, Plus, Search, WifiOff } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ChildShell } from '@/components/layout/ChildShell';
import { ParentShell } from '@/components/layout/ParentShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppData } from '@/lib/data/DataContext';
import { fetchSurahDetail, fetchSurahList, type SurahDetail, type SurahMeta } from '@/lib/quran/api';

export function QuranReaderPage({ mode }: { mode: 'parent' | 'child' }) {
  const { currentUser, children, addQuranLog } = useAppData();
  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const [selectedNumber, setSelectedNumber] = useState<number>(1);
  const [detail, setDetail] = useState<SurahDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState('');
  const [showLatin, setShowLatin] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [fontSize, setFontSize] = useState(28);
  const [targetChildId, setTargetChildId] = useState<string>(
    mode === 'child' ? (currentUser?.id ?? children[0]?.id ?? '') : (children[0]?.id ?? ''),
  );

  useEffect(() => {
    let active = true;
    void fetchSurahList().then((list) => {
      if (active) setSurahs(list);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetchSurahDetail(selectedNumber).then((d) => {
      if (active) {
        setDetail(d);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [selectedNumber]);

  const filteredSurahs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        String(s.number) === q,
    );
  }, [surahs, search]);

  const handleBookmarkAyah = (ayahNumber: number) => {
    if (!detail || !targetChildId) return;
    addQuranLog(targetChildId, 'quran', detail.meta.englishName, 1, ayahNumber);
  };

  const content = (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bento-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Cari surah (mis. Yasin, 67)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-48 pl-9 sm:w-56"
            />
          </div>

          <select
            value={selectedNumber}
            onChange={(e) => setSelectedNumber(Number(e.target.value))}
            className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {filteredSurahs.map((s) => (
              <option key={s.number} value={s.number}>
                {s.number}. {s.englishName} ({s.numberOfAyahs} ayat)
              </option>
            ))}
          </select>

          {mode === 'parent' && children.length > 0 && (
            <select
              value={targetChildId}
              onChange={(e) => setTargetChildId(e.target.value)}
              title="Simpan bookmark untuk anak"
              className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              {children.map((c) => (
                <option key={c.id} value={c.id}>Catat utk: {c.name}</option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={showLatin ? 'emerald' : 'outline'}
            onClick={() => setShowLatin((v) => !v)}
          >
            {showLatin ? 'Lafadz: ON' : 'Lafadz: OFF'}
          </Button>
          <Button
            size="sm"
            variant={showTranslation ? 'default' : 'outline'}
            onClick={() => setShowTranslation((v) => !v)}
          >
            <Languages className="h-3.5 w-3.5" />
            {showTranslation ? 'Terjemah: ON' : 'Terjemah: OFF'}
          </Button>
          <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-1 dark:border-slate-700 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.max(20, s - 4))}
              className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Perkecil huruf Arab"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="px-1 text-xs font-medium">{fontSize}</span>
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.min(44, s + 4))}
              className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Perbesar huruf Arab"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Surah Header & Ayahs */}
      {loading || !detail ? (
        <div className="bento-card flex flex-col items-center justify-center gap-2 p-12 text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin text-sky-600" />
          <p className="text-sm">Memuat mushaf Rasm Utsmani...</p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="bento-card flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-sky-50 via-white to-emerald-50 p-5 dark:from-sky-950/40 dark:via-slate-900 dark:to-emerald-950/30">
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="default">Surah ke-{detail.meta.number}</Badge>
                <Badge variant={detail.source === 'offline-fallback' ? 'amber' : 'emerald'}>
                  {detail.source === 'offline-fallback' ? (
                    <>
                      <WifiOff className="h-3 w-3" /> Offline Ringkas
                    </>
                  ) : detail.source === 'cache' ? (
                    'Tersimpan Offline'
                  ) : (
                    'Rasm Utsmani'
                  )}
                </Badge>
              </div>
              <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
                {detail.meta.englishName}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {detail.meta.englishNameTranslation} · {detail.meta.numberOfAyahs} ayat · {detail.meta.revelationType === 'Meccan' ? 'Makkiyah' : 'Madaniyah'}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Sumber Arab: {detail.arabicSourceLabel} · {detail.latinSourceLabel}
              </p>
            </div>
            <p className="font-quran text-3xl text-emerald-700 dark:text-emerald-400" dir="rtl">
              {detail.meta.name}
            </p>
          </div>

          {detail.meta.number !== 1 && detail.meta.number !== 9 && (
            <div className="bento-card py-4 text-center">
              <p className="font-quran text-2xl text-slate-800 dark:text-slate-100" dir="rtl">
                بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
              </p>
            </div>
          )}

          <div className="space-y-3">
            {detail.ayahs.map((ayah) => (
              <div key={ayah.numberInSurah} className="bento-card p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-sky-50 px-2.5 text-xs font-bold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                    {ayah.numberInSurah}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleBookmarkAyah(ayah.numberInSurah)}
                    title="Simpan ke catatan mengaji"
                  >
                    <BookmarkCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Tandai Batas Ngaji
                  </Button>
                </div>

                <p
                  dir="rtl"
                  style={{ fontSize: `${fontSize}px` }}
                  className="font-quran text-right text-slate-900 dark:text-slate-50"
                >
                  {ayah.arabic}
                </p>

                {showLatin && ayah.latin && (
                  <p className="mt-3 rounded-xl bg-sky-50/70 px-3.5 py-2 text-sm font-medium italic text-sky-900 dark:bg-sky-500/10 dark:text-sky-200">
                    {ayah.latin}
                  </p>
                )}

                {showTranslation && (
                  <p className="mt-2.5 border-t border-slate-100 pt-2.5 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                    {ayah.translation}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              disabled={selectedNumber <= 1}
              onClick={() => {
                setSelectedNumber((n) => Math.max(1, n - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              ← Surah Sebelumnya
            </Button>
            <Button
              variant="outline"
              disabled={selectedNumber >= 114}
              onClick={() => {
                setSelectedNumber((n) => Math.min(114, n + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Surah Berikutnya →
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  if (mode === 'parent') {
    return (
      <ParentShell
        title="Al-Qur'an Utsmani & Terjemahan"
        subtitle="114 surah lengkap Rasm Utsmani + Terjemahan Bahasa Indonesia (cache offline otomatis)"
        actions={
          <Badge variant="emerald" className="hidden sm:inline-flex">
            <BookOpen className="h-3 w-3" />
            Rasm Utsmani
          </Badge>
        }
      >
        {content}
      </ParentShell>
    );
  }

  return <ChildShell title="Al-Qur'an Utsmani">{content}</ChildShell>;
}
