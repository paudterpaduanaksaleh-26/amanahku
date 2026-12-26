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

export async function showDeviceNotification(title: string, body: string) {
  toast.info(title, { description: body, duration: 7000 });
  if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') {
    return;
  }

  const options: NotificationOptions & { vibrate?: number[]; renotify?: boolean } = {
    body,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: `amanahku-${Date.now()}`,
    renotify: true,
    vibrate: [200, 100, 200],
  };

  // Pada PWA Android, ServiceWorkerRegistration.showNotification adalah cara resmi agar muncul di panel notifikasi HP
  if ('serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(title, options);
      return;
    } catch {
      // Fallback ke Notification API standar
    }
  }

  try {
    new Notification(title, options);
  } catch {
    // Abaikan jika browser memblokir constructor Notification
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
