import { BellRing, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { showDeviceNotification } from '@/hooks/usePrayerReminder';

export function NotificationPermissionBanner() {
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported',
  );
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.sessionStorage.getItem('amanahku_notif_banner_dismissed') === '1';
  });

  if (dismissed || permission !== 'default') return null;

  const enable = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === 'granted') {
      toast.success('Notifikasi PWA diaktifkan!');
      void showDeviceNotification(
        'Notifikasi AmanahKu Aktif',
        'Pengingat waktu sholat dan aktivitas keluarga akan muncul di perangkat ini.',
      );
    } else {
      toast.warning('Izin notifikasi ditolak. Anda dapat mengaktifkannya lewat setelan aplikasi.');
    }
  };

  const dismiss = () => {
    setDismissed(true);
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem('amanahku_notif_banner_dismissed', '1');
    }
  };

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-3.5 py-2.5 text-xs dark:border-emerald-500/30 dark:bg-emerald-950/40">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
          <BellRing className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="font-bold text-emerald-950 dark:text-emerald-100">Aktifkan Notifikasi Pengingat</p>
          <p className="truncate text-[11px] text-emerald-800/80 dark:text-emerald-200/80">
            Agar pop-up waktu sholat &amp; pengingat muncul di status bar HP.
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <Button size="sm" variant="emerald" onClick={() => void enable()}>
          Izinkan
        </Button>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Tutup banner notifikasi"
          className="rounded-lg p-1.5 text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
