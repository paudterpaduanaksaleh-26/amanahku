import { BookHeart, Camera, Download, Gift, Home, ListChecks, LogOut, MoonStar, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { NotificationPermissionBanner } from '@/components/layout/NotificationPermissionBanner';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { ScreenLockOverlay } from '@/components/screen/ScreenLockOverlay';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { MemberAvatar } from '@/components/ui/member-avatar';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import { useAppData } from '@/lib/data/DataContext';
import { cn } from '@/lib/utils';

function resizeAvatarToDataUrl(file: File, maxSize = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => reject(new Error('Gagal membaca gambar'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}

export function ChildShell({ title, children }: { title: string; children: ReactNode }) {
  const { currentUser, logout, state, updateMember } = useAppData();
  const navigate = useNavigate();
  const { isInstalled, triggerInstall } = usePwaInstall();

  const [photoDialogOpen, setPhotoDialogOpen] = useState(false);
  const [draftAvatar, setDraftAvatar] = useState<string | null | undefined>(currentUser?.avatarUrl);

  const openPhotoDialog = () => {
    setDraftAvatar(currentUser?.avatarUrl);
    setPhotoDialogOpen(true);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    try {
      const dataUrl = await resizeAvatarToDataUrl(file);
      setDraftAvatar(dataUrl);
    } catch {
      toast.error('Gagal memproses foto.');
    }
  };

  const saveAvatar = () => {
    if (!currentUser) return;
    updateMember(currentUser.id, {
      name: currentUser.name,
      avatarUrl: draftAvatar ?? null,
    });
    setPhotoDialogOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={openPhotoDialog}
              title="Ganti foto profil"
              className="group relative shrink-0 rounded-full focus:outline-none"
            >
              <MemberAvatar
                name={currentUser?.name ?? 'Anak'}
                avatarColor={currentUser?.avatarColor ?? 'bg-emerald-600'}
                avatarUrl={currentUser?.avatarUrl}
                sizeClass="h-10 w-10 text-sm"
              />
              <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-white ring-2 ring-white dark:ring-slate-900">
                <Camera className="h-2.5 w-2.5" />
              </span>
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{title}</p>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {state.family.name} ·{' '}
                <button type="button" onClick={openPhotoDialog} className="font-semibold text-emerald-600 hover:underline">
                  Ganti Foto
                </button>
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {!isInstalled && (
              <button
                type="button"
                onClick={() => void triggerInstall()}
                aria-label="Install Aplikasi"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Install</span>
              </button>
            )}
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto min-w-0 max-w-3xl p-4 pb-28 md:p-6">
        <NotificationPermissionBanner />
        {children}
      </main>
      <ScreenLockOverlay />

      <Dialog open={photoDialogOpen} onOpenChange={setPhotoDialogOpen}>
        <DialogContent>
          <DialogTitle>Ganti Foto Profil Kamu</DialogTitle>
          <DialogDescription>
            Pilih foto keren dari HP kamu agar tampil di beranda dan dashboard keluarga.
          </DialogDescription>
          <div className="mt-4 flex flex-col items-center gap-4">
            <MemberAvatar
              name={currentUser?.name ?? 'Anak'}
              avatarColor={currentUser?.avatarColor ?? 'bg-emerald-600'}
              avatarUrl={draftAvatar ?? undefined}
              sizeClass="h-24 w-24 text-2xl"
            />
            <div className="flex flex-wrap items-center justify-center gap-2">
              <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                <Camera className="h-4 w-4 text-emerald-600" />
                Pilih Foto dari Galeri
                <input type="file" accept="image/*" className="hidden" onChange={(e) => void handleFileChange(e)} />
              </label>
              {draftAvatar && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-rose-600 hover:text-rose-700"
                  onClick={() => setDraftAvatar(null)}
                >
                  <Trash2 className="h-4 w-4" />
                  Hapus Foto
                </Button>
              )}
            </div>
            <div className="flex w-full justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <Button type="button" variant="outline" onClick={() => setPhotoDialogOpen(false)}>
                Batal
              </Button>
              <Button type="button" variant="emerald" onClick={saveAvatar}>
                Simpan Foto
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto grid max-w-3xl grid-cols-5 items-end gap-1 px-1.5 pb-1.5 pt-1">
          <NavLink
            to="/child"
            end
            className={({ isActive }) =>
              cn(
                'flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium',
                isActive ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400',
              )
            }
          >
            <Home className="h-4 w-4" />
            <span>Hari Ini</span>
          </NavLink>
          <NavLink
            to="/child/habits"
            className={({ isActive }) =>
              cn(
                'flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium',
                isActive ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400',
              )
            }
          >
            <ListChecks className="h-4 w-4" />
            <span>Habit</span>
          </NavLink>

          {/* Tombol Tengah Mengambang */}
          <NavLink
            to="/child/ibadah"
            className="flex flex-col items-center justify-center pb-0.5"
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    '-mt-5 flex h-12 w-12 items-center justify-center rounded-full shadow-lg ring-4 ring-white transition-transform dark:ring-slate-900',
                    isActive
                      ? 'bg-emerald-700 text-white scale-105'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700',
                  )}
                >
                  <MoonStar className="h-5 w-5" />
                </span>
                <span
                  className={cn(
                    'mt-0.5 text-[10px] font-semibold',
                    isActive ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400',
                  )}
                >
                  Ibadah
                </span>
              </>
            )}
          </NavLink>

          <NavLink
            to="/child/journal"
            className={({ isActive }) =>
              cn(
                'flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium',
                isActive ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400',
              )
            }
          >
            <BookHeart className="h-4 w-4" />
            <span>Jurnal</span>
          </NavLink>
          <NavLink
            to="/child/rewards"
            className={({ isActive }) =>
              cn(
                'flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium',
                isActive ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400',
              )
            }
          >
            <Gift className="h-4 w-4" />
            <span>Hadiah</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
