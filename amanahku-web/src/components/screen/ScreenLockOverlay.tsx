import { AlertTriangle, Clock, Lock, Plus, Send, Square } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { showDeviceNotification } from '@/hooks/usePrayerReminder';
import { useAppData } from '@/lib/data/DataContext';
import { todayIsoDate } from '@/lib/utils';

const LOCK_FLAG_KEY = 'amanahku_screen_lock_guard';
const CHEAT_COOLDOWN_MS = 15000;

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ScreenLockOverlay() {
  const {
    state,
    currentUser,
    childSummaries,
    stopScreenTimer,
    requestExtraScreenTime,
    penalizeScreenCheat,
  } = useAppData();

  const me = currentUser?.role === 'child' ? currentUser : null;
  const summary = me ? childSummaries.find((c) => c.member.id === me.id) : null;
  const activeSession = me ? state.screenSessions.find((s) => s.memberId === me.id && !s.endedAt) : null;

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [reqMinutes, setReqMinutes] = useState(15);
  const [reqReason, setReqReason] = useState('');
  const notifiedExpiredRef = useRef<string | null>(null);
  const lastCheatAtRef = useRef<number>(0);

  useEffect(() => {
    if (!activeSession) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeSession]);

  const quotaMinutes = summary?.screenQuotaMinutes ?? state.screenQuotaMinutes ?? 60;
  const completedUsedMinutes = summary?.screenUsedMinutes ?? 0;
  const elapsedSessionSeconds = activeSession?.startedAtMs
    ? Math.max(0, Math.floor((nowMs - activeSession.startedAtMs) / 1000))
    : 0;
  const totalQuotaSeconds = quotaMinutes * 60;
  const usedTotalSeconds = completedUsedMinutes * 60 + elapsedSessionSeconds;
  const remainingSeconds = Math.max(0, totalQuotaSeconds - usedTotalSeconds);
  const isLocked = Boolean(activeSession && remainingSeconds <= 0);

  const today = todayIsoDate();
  const pendingReq = me
    ? (state.screenTimeRequests ?? []).find(
        (r) => r.memberId === me.id && r.date === today && r.status === 'pending',
      )
    : undefined;

  // Kirim notifikasi perangkat saat waktu layar baru saja habis
  useEffect(() => {
    if (!isLocked || !activeSession) return;
    if (notifiedExpiredRef.current === activeSession.id) return;
    notifiedExpiredRef.current = activeSession.id;
    void showDeviceNotification(
      'Waktu Layar Habis!',
      'Batas waktu layar hari ini sudah habis. Tekan Selesai Main atau request tambah waktu ke orangtua.',
    );
  }, [isLocked, activeSession]);

  // Simpan flag proteksi & deteksi jika sebelumnya ditutup paksa saat terblokir
  useEffect(() => {
    if (!me || typeof window === 'undefined') return;
    try {
      const prevRaw = window.localStorage.getItem(LOCK_FLAG_KEY);
      if (prevRaw) {
        const prev = JSON.parse(prevRaw) as { memberId: string; locked: boolean; penalizedAt?: number };
        if (prev.memberId === me.id && prev.locked && isLocked) {
          const now = Date.now();
          if (now - (prev.penalizedAt ?? 0) > CHEAT_COOLDOWN_MS && now - lastCheatAtRef.current > CHEAT_COOLDOWN_MS) {
            lastCheatAtRef.current = now;
            penalizeScreenCheat(me.id, 'Menutup paksa AmanahKu saat layar terkunci');
          }
        }
      }
    } catch {
      // Abaikan parse error
    }
  }, [me, isLocked, penalizeScreenCheat]);

  useEffect(() => {
    if (!me || typeof window === 'undefined') return;
    if (!activeSession) {
      window.localStorage.removeItem(LOCK_FLAG_KEY);
      return;
    }

    const saveGuard = (penalizedAt?: number) => {
      window.localStorage.setItem(
        LOCK_FLAG_KEY,
        JSON.stringify({ memberId: me.id, locked: isLocked, penalizedAt }),
      );
    };
    saveGuard();

    const triggerCheatPenalty = () => {
      if (!isLocked) return;
      const now = Date.now();
      if (now - lastCheatAtRef.current < CHEAT_COOLDOWN_MS) return;
      lastCheatAtRef.current = now;
      saveGuard(now);
      penalizeScreenCheat(me.id, 'Keluar paksa / cheating saat waktu layar habis');
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        triggerCheatPenalty();
      }
    };

    const onPageHide = () => {
      triggerCheatPenalty();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [me, activeSession, isLocked, penalizeScreenCheat]);

  if (!me || !isLocked || !activeSession) return null;

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    requestExtraScreenTime(me.id, reqMinutes, reqReason);
    setReqReason('');
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Waktu Layar Habis"
    >
      <div className="w-full max-w-md space-y-5 rounded-3xl border border-rose-500/40 bg-slate-900 p-6 text-white shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400 ring-2 ring-rose-500/40">
            <Lock className="h-8 w-8" />
          </div>
          <Badge variant="rose">Waktu Layar Habis · 00:00</Badge>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white">Layar Terkunci</h2>
          <p className="mt-1 text-xs text-slate-300">
            Kuota waktu layar kamu hari ini ({quotaMinutes} menit) sudah habis. Letakkan HP atau minta izin tambah waktu ke Orangtua.
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          <p className="flex items-center gap-1.5 font-bold text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Peringatan Anti-Cheating
          </p>
          <p className="mt-1 leading-relaxed">
            Jangan menutup paksa atau keluar dari AmanahKu saat layar terkunci — sistem otomatis mengurangi <strong>-15 XP &amp; -10 poin</strong> setiap kali terdeteksi keluar paksa.
          </p>
        </div>

        {pendingReq ? (
          <div className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4 text-center">
            <Clock className="mx-auto h-5 w-5 text-sky-400" />
            <p className="mt-1 text-sm font-bold text-sky-200">
              Menunggu ACC Orangtua (+{pendingReq.requestedMinutes} menit)
            </p>
            <p className="mt-0.5 text-xs text-slate-300">&ldquo;{pendingReq.reason}&rdquo;</p>
          </div>
        ) : (
          <form onSubmit={handleRequestSubmit} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs font-bold text-slate-200">Request Tambah Waktu ke Orangtua</p>
            <div className="flex gap-1.5">
              {[15, 30, 45].map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => setReqMinutes(min)}
                  className={`flex-1 rounded-xl border py-2 text-xs font-bold transition ${
                    reqMinutes === min
                      ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                      : 'border-slate-700 bg-slate-900 text-slate-300'
                  }`}
                >
                  +{min} menit
                </button>
              ))}
            </div>
            <Input
              placeholder="Alasan (contoh: selesaiin 1 video belajar)"
              value={reqReason}
              onChange={(e) => setReqReason(e.target.value)}
              className="border-slate-700 bg-slate-900 text-white placeholder:text-slate-500"
              required
            />
            <Button type="submit" variant="emerald" className="w-full">
              <Plus className="h-4 w-4" />
              <Send className="h-3.5 w-3.5" />
              Kirim Request (+{reqMinutes}m)
            </Button>
          </form>
        )}

        <Button
          type="button"
          variant="destructive"
          size="lg"
          className="w-full"
          onClick={() => stopScreenTimer(me.id)}
        >
          <Square className="h-4 w-4" />
          Selesai Main &amp; Tutup Sesi
        </Button>
      </div>
    </div>
  );
}
