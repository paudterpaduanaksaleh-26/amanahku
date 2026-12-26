import { Bell, BellRing, Check } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { showDeviceNotification } from '@/hooks/usePrayerReminder';
import { useAppData } from '@/lib/data/DataContext';
import type { PrayerName } from '@/lib/data/types';

const PRAYER_LABELS: Array<{ key: PrayerName; label: string }> = [
  { key: 'subuh', label: 'Subuh' },
  { key: 'dzuhur', label: 'Dzuhur' },
  { key: 'ashar', label: 'Ashar' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isya', label: 'Isya' },
];

export function PrayerReminderCard({ compact = false }: { compact?: boolean }) {
  const { state, updatePrayerReminder } = useAppData();
  const reminder = state.prayerReminder;
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported',
  );

  const requestPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      toast.error('Browser ini belum mendukung notifikasi perangkat.');
      return;
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === 'granted') {
      toast.success('Notifikasi waktu sholat diaktifkan di perangkat ini!');
      void showDeviceNotification(
        'Notifikasi AmanahKu Aktif',
        `Pengingat sholat & amanah siap muncul di perangkat ini (${state.family.city}).`,
      );
    } else {
      toast.warning('Izin notifikasi belum diberikan di browser/HP.');
    }
  };

  const testNotification = () => {
    if (permission !== 'granted') {
      void requestPermission();
      return;
    }
    void showDeviceNotification(
      'Tes Pengingat Sholat — AmanahKu',
      `Notifikasi berhasil aktif untuk jadwal ${state.family.city}.`,
    );
  };

  const togglePrayer = (prayer: PrayerName) => {
    updatePrayerReminder({
      ...reminder,
      prayers: { ...reminder.prayers, [prayer]: !reminder.prayers[prayer] },
    });
  };

  return (
    <div className="bento-card space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <BellRing className="h-4 w-4 text-sky-600" />
            Pengingat Waktu Sholat
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Notifikasi otomatis di HP anak &amp; orangtua saat waktu sholat hampir tiba.
          </p>
        </div>

        <Badge variant={permission === 'granted' ? 'emerald' : 'amber'}>
          {permission === 'granted' ? 'Izin Aktif' : permission === 'denied' ? 'Diblokir' : 'Belum Aktif'}
        </Badge>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant={reminder.enabled ? 'emerald' : 'outline'}
          onClick={() => updatePrayerReminder({ ...reminder, enabled: !reminder.enabled })}
        >
          <Bell className="h-3.5 w-3.5" />
          {reminder.enabled ? 'Pengingat: ON' : 'Pengingat: OFF'}
        </Button>

        {permission !== 'granted' && (
          <Button size="sm" onClick={() => void requestPermission()}>
            Aktifkan Notifikasi HP
          </Button>
        )}

        <Button size="sm" variant="outline" onClick={testNotification}>
          Uji Notifikasi
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Kirim pengingat</p>
          <div className="flex flex-wrap gap-1.5">
            {([0, 5, 10, 15] as const).map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => updatePrayerReminder({ ...reminder, minutesBefore: min })}
                className={`min-h-9 rounded-xl px-3 text-xs font-medium transition ${
                  reminder.minutesBefore === min
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {min === 0 ? 'Saat Adzan' : `${min} mnt sebelumnya`}
              </button>
            ))}
          </div>
        </div>

        {!compact && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Waktu sholat yang diingatkan</p>
            <div className="flex flex-wrap gap-1.5">
              {PRAYER_LABELS.map((p) => {
                const active = reminder.prayers[p.key];
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => togglePrayer(p.key)}
                    className={`inline-flex min-h-9 items-center gap-1 rounded-xl px-2.5 text-xs font-medium transition ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        Saat aplikasi dibuka/di latar depan, pengingat berjalan otomatis. Untuk notifikasi saat HP terkunci/aplikasi tertutup penuh, aktifkan Web Push HTTPS setelah deploy ke Cloudflare Pages &amp; Supabase.
      </p>
    </div>
  );
}
