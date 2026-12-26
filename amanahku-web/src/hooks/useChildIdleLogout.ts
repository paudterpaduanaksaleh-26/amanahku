import { useEffect } from 'react';
import { toast } from 'sonner';
import { useAppData } from '@/lib/data/DataContext';

const IDLE_MS = 15 * 60 * 1000; // 15 menit (PRD §6)

export function useChildIdleLogout() {
  const { state, currentUser, logout } = useAppData();

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'child') return;

    // Jeda idle logout jika timer waktu layar anak sedang berjalan agar layar blokir tetap bekerja
    const hasActiveScreenTimer = state.screenSessions.some(
      (s) => s.memberId === currentUser.id && !s.endedAt,
    );
    if (hasActiveScreenTimer) return;

    let timerId = window.setTimeout(() => {
      logout();
      toast.info('Sesi anak berakhir otomatis karena tidak aktif selama 15 menit.');
    }, IDLE_MS);

    const reset = () => {
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        logout();
        toast.info('Sesi anak berakhir otomatis karena tidak aktif selama 15 menit.');
      }, IDLE_MS);
    };

    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, reset, { passive: true }));

    return () => {
      window.clearTimeout(timerId);
      events.forEach((ev) => window.removeEventListener(ev, reset));
    };
  }, [currentUser, logout, state.screenSessions]);
}
