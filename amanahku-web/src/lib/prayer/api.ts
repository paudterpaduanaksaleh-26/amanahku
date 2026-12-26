import type { PrayerTimes } from '@/lib/data/types';

export interface PrayerCity {
  id: string;
  lokasi: string;
}

export async function searchPrayerCities(keyword: string): Promise<PrayerCity[]> {
  const q = keyword.trim();
  if (q.length < 3) return [];
  const res = await fetch(`https://api.myquran.com/v2/sholat/kota/cari/${encodeURIComponent(q)}`);
  if (!res.ok) throw new Error('Gagal mencari kota');
  const json = (await res.json()) as { status: boolean; data?: PrayerCity[] };
  return json.status && Array.isArray(json.data) ? json.data : [];
}

export async function fetchPrayerTimesByDate(cityId: string, isoDate: string): Promise<PrayerTimes> {
  const [y, m, d] = isoDate.split('-');
  const url = `https://api.myquran.com/v2/sholat/jadwal/${encodeURIComponent(cityId)}/${y}/${m}/${d}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Gagal mengambil jadwal sholat dari internet');
  const json = (await res.json()) as {
    status: boolean;
    data?: {
      jadwal?: {
        subuh: string;
        dzuhur: string;
        ashar: string;
        maghrib: string;
        isya: string;
      };
    };
  };

  const j = json.data?.jadwal;
  if (!json.status || !j) {
    throw new Error('Data jadwal sholat tidak tersedia');
  }

  return {
    date: isoDate,
    subuh: j.subuh,
    dzuhur: j.dzuhur,
    ashar: j.ashar,
    maghrib: j.maghrib,
    isya: j.isya,
  };
}
