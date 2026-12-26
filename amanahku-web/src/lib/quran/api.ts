export interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface AyahItem {
  numberInSurah: number;
  arabic: string;
  latin: string;
  translation: string;
}

export interface SurahDetail {
  meta: SurahMeta;
  ayahs: AyahItem[];
  source: 'api' | 'cache' | 'offline-fallback';
  arabicSourceLabel: string;
  latinSourceLabel: string;
}

const SURAH_LIST_KEY = 'amanahku_quran_surahs_v2';
const SURAH_DETAIL_PREFIX = 'amanahku_quran_surah_v2_';

function cleanArabic(text: string): string {
  return text.replace(/^\uFEFF/, '').trim();
}

export const OFFLINE_SURAH_LIST: SurahMeta[] = [
  { number: 1, name: 'سُورَةُ ٱلْفَاتِحَةِ', englishName: 'Al-Faatiha', englishNameTranslation: 'Pembukaan', numberOfAyahs: 7, revelationType: 'Meccan' },
  { number: 112, name: 'سُورَةُ الإِخْلَاصِ', englishName: 'Al-Ikhlaas', englishNameTranslation: 'Ikhlas', numberOfAyahs: 4, revelationType: 'Meccan' },
  { number: 113, name: 'سُورَةُ الفَلَقِ', englishName: 'Al-Falaq', englishNameTranslation: 'Waktu Subuh', numberOfAyahs: 5, revelationType: 'Meccan' },
  { number: 114, name: 'سُورَةُ النَّاسِ', englishName: 'An-Naas', englishNameTranslation: 'Manusia', numberOfAyahs: 6, revelationType: 'Meccan' },
];

const OFFLINE_SURAHS: Record<number, AyahItem[]> = {
  1: [
    { numberInSurah: 1, arabic: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ', latin: 'Bismillāhir-raḥmānir-raḥīm(i).', translation: 'Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang.' },
    { numberInSurah: 2, arabic: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ', latin: 'Al-ḥamdu lillāhi rabbil-‘ālamīn(a).', translation: 'Segala puji bagi Allah, Tuhan semesta alam.' },
    { numberInSurah: 3, arabic: 'ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ', latin: 'Ar-raḥmānir-raḥīm(i).', translation: 'Yang Maha Pengasih lagi Maha Penyayang.' },
    { numberInSurah: 4, arabic: 'مَـٰلِكِ يَوْمِ ٱلدِّينِ', latin: 'Māliki yaumid-dīn(i).', translation: 'Pemilik hari Pembalasan.' },
    { numberInSurah: 5, arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', latin: 'Iyyāka na‘budu wa iyyāka nasta‘īn(u).', translation: 'Hanya kepada Engkaulah kami menyembah dan hanya kepada Engkaulah kami mohon pertolongan.' },
    { numberInSurah: 6, arabic: 'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ', latin: 'Ihdinaṣ-ṣirāṭal-mustaqīm(a).', translation: 'Tunjukilah kami jalan yang lurus.' },
    { numberInSurah: 7, arabic: 'صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ', latin: 'Ṣirāṭal-lażīna an‘amta ‘alaihim gairil-magḍūbi ‘alaihim wa laḍ-ḍāllīn(a).', translation: '(yaitu) jalan orang-orang yang telah Engkau beri nikmat kepadanya; bukan (jalan) mereka yang dimurkai, dan bukan (pula jalan) mereka yang sesat.' },
  ],
  112: [
    { numberInSurah: 1, arabic: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ', latin: 'Qul huwallāhu aḥad(un).', translation: 'Katakanlah (Muhammad): "Dialah Allah, Yang Maha Esa."' },
    { numberInSurah: 2, arabic: 'ٱللَّهُ ٱلصَّمَدُ', latin: 'Allāhuṣ-ṣamad(u).', translation: 'Allah tempat meminta segala sesuatu.' },
    { numberInSurah: 3, arabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', latin: 'Lam yalid wa lam yūlad.', translation: '(Allah) tidak beranak dan tidak pula diperanakkan.' },
    { numberInSurah: 4, arabic: 'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ', latin: 'Wa lam yakul lahū kufuwan aḥad(un).', translation: 'Dan tidak ada sesuatu yang setara dengan Dia.' },
  ],
  113: [
    { numberInSurah: 1, arabic: 'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ', latin: 'Qul a‘ūżu birabbil-falaq(i).', translation: 'Katakanlah: "Aku berlindung kepada Tuhan yang menguasai subuh (fajar)."' },
    { numberInSurah: 2, arabic: 'مِن شَرِّ مَا خَلَقَ', latin: 'Min syarri mā khalaq(a).', translation: 'Dari kejahatan (makhluk yang) Dia ciptakan.' },
    { numberInSurah: 3, arabic: 'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ', latin: 'Wa min syarri gāsiqin iżā waqab(a).', translation: 'Dan dari kejahatan malam apabila telah gelap gulita.' },
    { numberInSurah: 4, arabic: 'وَمِن شَرِّ ٱلنَّفَّـٰثَـٰتِ فِى ٱلْعُقَدِ', latin: 'Wa min syarrin-naffāṡāti fil-‘uqad(i).', translation: 'Dan dari kejahatan perempuan-perempuan penyihir yang meniup pada buhul-buhul (talinya).' },
    { numberInSurah: 5, arabic: 'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', latin: 'Wa min syarri ḥāsidin iżā ḥasad(a).', translation: 'Dan dari kejahatan orang yang dengki apabila dia dengki.' },
  ],
  114: [
    { numberInSurah: 1, arabic: 'قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ', latin: 'Qul a‘ūżu birabbin-nās(i).', translation: 'Katakanlah: "Aku berlindung kepada Tuhannya manusia."' },
    { numberInSurah: 2, arabic: 'مَلِكِ ٱلنَّاسِ', latin: 'Malikin-nās(i).', translation: 'Raja manusia.' },
    { numberInSurah: 3, arabic: 'إِلَـٰهِ ٱلنَّاسِ', latin: 'Ilāhin-nās(i).', translation: 'Sembahan manusia.' },
    { numberInSurah: 4, arabic: 'مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ', latin: 'Min syarril-waswāsil-khannās(i).', translation: 'Dari kejahatan (bisikan) setan yang bersembunyi.' },
    { numberInSurah: 5, arabic: 'ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ', latin: 'Allażī yuwaswisu fī ṣudūrin-nās(i).', translation: 'Yang membisikkan (kejahatan) ke dalam dada manusia.' },
    { numberInSurah: 6, arabic: 'مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ', latin: 'Minal jinnati wan-nās(i).', translation: 'Dari (golongan) jin dan manusia.' },
  ],
};

export async function fetchSurahList(): Promise<SurahMeta[]> {
  try {
    const cached = window.localStorage.getItem(SURAH_LIST_KEY);
    if (cached) {
      return JSON.parse(cached) as SurahMeta[];
    }
  } catch {
    // Abaikan error cache
  }

  try {
    const res = await fetch('https://api.alquran.cloud/v1/surah');
    if (!res.ok) throw new Error('Gagal memuat daftar surah');
    const json = (await res.json()) as { data: SurahMeta[] };
    try {
      window.localStorage.setItem(SURAH_LIST_KEY, JSON.stringify(json.data));
    } catch {
      // Abaikan quota error
    }
    return json.data;
  } catch {
    return OFFLINE_SURAH_LIST;
  }
}

export async function fetchSurahDetail(surahNumber: number): Promise<SurahDetail> {
  const cacheKey = `${SURAH_DETAIL_PREFIX}${surahNumber}`;
  try {
    const cached = window.localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached) as SurahDetail;
      return { ...parsed, source: 'cache' };
    }
  } catch {
    // Abaikan error cache
  }

  try {
    // Ambil teks Arab Rasm Utsmani (Tanzil / Mushaf Madinah) + transliterasi fallback + terjemahan Indonesia dari api.alquran.cloud
    // dan utamakan lafadz Latin ejaan Indonesia + terjemahan Kemenag RI dari equran.id v2 jika tersedia.
    const [alquranRes, equranRes] = await Promise.allSettled([
      fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,en.transliteration,id.indonesian`),
      fetch(`https://equran.id/api/v2/surat/${surahNumber}`),
    ]);

    if (alquranRes.status !== 'fulfilled' || !alquranRes.value.ok) {
      throw new Error('Gagal memuat mushaf Utsmani');
    }

    const alquranJson = (await alquranRes.value.json()) as {
      data: Array<{
        number: number;
        name: string;
        englishName: string;
        englishNameTranslation: string;
        numberOfAyahs: number;
        revelationType: string;
        ayahs: Array<{ numberInSurah: number; text: string }>;
      }>;
    };

    const arabicEd = alquranJson.data[0];
    const fallbackLatinEd = alquranJson.data[1];
    const fallbackIdEd = alquranJson.data[2];

    let equranAyat: Array<{ teksLatin: string; teksIndonesia: string }> | null = null;
    if (equranRes.status === 'fulfilled' && equranRes.value.ok) {
      const eqJson = (await equranRes.value.json()) as {
        data?: { ayat?: Array<{ teksLatin: string; teksIndonesia: string }> };
      };
      if (eqJson.data?.ayat && eqJson.data.ayat.length === arabicEd.ayahs.length) {
        equranAyat = eqJson.data.ayat;
      }
    }

    const detail: SurahDetail = {
      meta: {
        number: arabicEd.number,
        name: cleanArabic(arabicEd.name),
        englishName: arabicEd.englishName,
        englishNameTranslation: arabicEd.englishNameTranslation,
        numberOfAyahs: arabicEd.numberOfAyahs,
        revelationType: arabicEd.revelationType,
      },
      ayahs: arabicEd.ayahs.map((a, idx) => ({
        numberInSurah: a.numberInSurah,
        arabic: cleanArabic(a.text),
        latin: (equranAyat?.[idx]?.teksLatin ?? fallbackLatinEd?.ayahs[idx]?.text ?? '').trim(),
        translation: (equranAyat?.[idx]?.teksIndonesia ?? fallbackIdEd?.ayahs[idx]?.text ?? '').trim(),
      })),
      source: 'api',
      arabicSourceLabel: 'Rasm Utsmani (Tanzil / Mushaf Madinah via alquran.cloud)',
      latinSourceLabel: equranAyat
        ? 'Lafadz & Terjemahan Kemenag RI (via equran.id v2)'
        : 'Transliterasi & Terjemahan (via alquran.cloud)',
    };

    try {
      window.localStorage.setItem(cacheKey, JSON.stringify(detail));
    } catch {
      // Abaikan quota error
    }

    return detail;
  } catch {
    const meta = OFFLINE_SURAH_LIST.find((s) => s.number === surahNumber) ?? OFFLINE_SURAH_LIST[0];
    return {
      meta,
      ayahs: OFFLINE_SURAHS[meta.number] ?? OFFLINE_SURAHS[1],
      source: 'offline-fallback',
      arabicSourceLabel: 'Rasm Utsmani Offline Ringkas',
      latinSourceLabel: 'Lafadz & Terjemahan Kemenag RI (Lokal)',
    };
  }
}
