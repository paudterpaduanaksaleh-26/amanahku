import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notifyListeners();
  });
}

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
  );
}

function isIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) && !('MSStream' in window);
}

export function usePwaInstall() {
  const [, setTick] = useState(0);
  const [installed, setInstalled] = useState(isStandaloneMode);

  useEffect(() => {
    const sync = () => {
      setInstalled(isStandaloneMode());
      setTick((t) => t + 1);
    };
    listeners.add(sync);

    const mq = window.matchMedia('(display-mode: standalone)');
    mq.addEventListener?.('change', sync);
    return () => {
      listeners.delete(sync);
      mq.removeEventListener?.('change', sync);
    };
  }, []);

  const triggerInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        deferredPrompt = null;
        setInstalled(true);
        toast.success('AmanahKu sedang dipasang ke perangkat Anda.');
      }
      notifyListeners();
      return;
    }

    if (isIosSafari()) {
      toast.info('Untuk iPhone/iPad: tekan ikon Share (kotak panah ke atas), lalu pilih "Add to Home Screen".', {
        duration: 6000,
      });
      return;
    }

    toast.info('Buka menu browser (⋮) lalu pilih "Install app / Tambahkan ke Layar Utama".', {
      duration: 5000,
    });
  };

  return {
    canPrompt: Boolean(deferredPrompt),
    isInstalled: installed,
    triggerInstall,
  };
}
