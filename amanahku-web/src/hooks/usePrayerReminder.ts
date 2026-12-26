import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useAppData } from '@/lib/data/DataContext';
import type { PrayerName } from '@/lib/data/types';

const PRAYER_LABELS: Record<PrayerName, string> = {
  subuh: 'Subuh',
  dzuhur: 'Dzuhur',
  ashar: 'Ashar',
  maghrib: 'Maghrib',
  isya: 'Isya',
};

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function showDeviceNotification(title: string, body: string) {
  toast.info(title, { description: body, duration: 7000 });
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: '/icons/amanahku-logo.png',
      });
    } catch {
      // Beberapa browser mobile mewajibkan ServiceWorkerRegistration.showNotification
      if ('serviceWorker' in navigator) {
        void navigator.serviceWorker.ready.then((reg) => {
          void reg.showNotification(title, { body, icon: '/icons/amanahku-logo.png' });
        });
      }
    }
  }
}

export function usePrayerReminder() {
  const { state } = useAppData();
  const notifiedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const check = () => {
      const reminder = state.prayerReminder;
      if (!reminder?.enabled) return;

      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const dayKey = now.toISOString().slice(0, 10);

      (Object.keys(PRAYER_LABELS) as PrayerName[]).forEach((prayer) => {
        if (!reminder.prayers[prayer]) return;
        const timeStr = state.prayerTimes[prayer];
        if (!timeStr) return;

        const targetMinutes = toMinutes(timeStr) - reminder.minutesBefore;
        const notifKey = `${dayKey}-${prayer}-${reminder.minutesBefore}`;

        if (nowMinutes === targetMinutes && !notifiedRef.current.has(notifKey)) {
          notifiedRef.current.add(notifKey);
          const label = PRAYER_LABELS[prayer];
          const title =
            reminder.minutesBefore === 0
              ? `Waktu Sholat ${label} Telah Tiba`
              : `${reminder.minutesBefore} Menit Menuju Sholat ${label}`;
          const body = `Jadwal ${label} hari ini pukul ${timeStr} (${state.family.city}). Mari bersiap wudhu & sholat.`;
          showDeviceNotification(title, body);
        }
      });
    };

    check();
    const id = window.setInterval(check, 30000);
    return () => window.clearInterval(id);
  }, [state.prayerReminder, state.prayerTimes, state.family.city]);
}
