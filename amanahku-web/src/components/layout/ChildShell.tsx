import { BookHeart, Download, Gift, Home, ListChecks, LogOut, MoonStar } from 'lucide-react';
import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { NotificationPermissionBanner } from '@/components/layout/NotificationPermissionBanner';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { ScreenLockOverlay } from '@/components/screen/ScreenLockOverlay';
import { MemberAvatar } from '@/components/ui/member-avatar';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import { useAppData } from '@/lib/data/DataContext';
import { cn } from '@/lib/utils';

export function ChildShell({ title, children }: { title: string; children: ReactNode }) {
  const { currentUser, logout, state } = useAppData();
  const navigate = useNavigate();
  const { isInstalled, triggerInstall } = usePwaInstall();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <MemberAvatar
              name={currentUser?.name ?? 'Anak'}
              avatarColor={currentUser?.avatarColor ?? 'bg-emerald-600'}
              avatarUrl={currentUser?.avatarUrl}
              sizeClass="h-9 w-9 text-sm"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{title}</p>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{state.family.name}</p>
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
            Hari Ini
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
            Habit
          </NavLink>

          {/* Center Floating Action: Ibadah */}
          <NavLink to="/child/ibadah" className="flex flex-col items-center justify-center">
            <span className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg shadow-emerald-600/30 ring-4 ring-white dark:ring-slate-900">
              <MoonStar className="h-5 w-5" />
            </span>
            <span className="mt-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">Ibadah</span>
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
            Jurnal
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
            Hadiah
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
