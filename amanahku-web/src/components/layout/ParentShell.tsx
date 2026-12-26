import {
  AlertTriangle,
  BarChart3,
  BookHeart,
  BookOpen,
  CalendarClock,
  CheckSquare,
  Download,
  FileSignature,
  Gift,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  MoonStar,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MemberAvatar } from '@/components/ui/member-avatar';
import { useAppData } from '@/lib/data/DataContext';
import { cn } from '@/lib/utils';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const NAV_GROUPS = [
  {
    label: 'UTAMA & HARIAN',
    items: [
      { to: '/parent', label: 'Beranda', icon: LayoutDashboard, end: true },
      { to: '/parent/tasks', label: 'Kelola Task', icon: CheckSquare },
      { to: '/parent/habits', label: 'Habit Training', icon: ListChecks },
      { to: '/parent/journal', label: 'Jurnal Harian', icon: BookHeart },
    ],
  },
  {
    label: 'IBADAH & KARAKTER',
    items: [
      { to: '/parent/ibadah', label: 'Ibadah & Sholat', icon: MoonStar },
      { to: '/parent/quran', label: "Al-Qur'an Utsmani", icon: BookOpen },
      { to: '/parent/planners', label: 'Planner Anak', icon: CalendarClock },
      { to: '/parent/violations', label: 'Pelanggaran', icon: AlertTriangle },
    ],
  },
  {
    label: 'HADIAH & LAPORAN',
    items: [
      { to: '/parent/rewards', label: 'Toko Hadiah', icon: Gift },
      { to: '/parent/reports', label: 'Laporan', icon: BarChart3 },
      { to: '/parent/agreements', label: 'Kesepakatan', icon: FileSignature },
    ],
  },
  {
    label: 'KELUARGA',
    items: [{ to: '/parent/family', label: 'Keluarga & Rank', icon: Users }],
  },
];

export function ParentShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { state, currentUser, logout, resetMockData, resetSimulationZero, dataMode, cloudStatus } = useAppData();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      setInstallPrompt(null);
      return;
    }
    toast.info('Pasang AmanahKu: buka menu browser (⋮) lalu pilih "Install app / Tambahkan ke Layar Utama".');
  };

  const pendingCount =
    state.taskInstances.filter((t) => t.status === 'pending').length +
    state.redemptions.filter((r) => r.status === 'pending').length +
    state.rewardProposals.filter((p) => p.status === 'pending').length +
    state.journals.filter((j) => j.status === 'submitted').length +
    state.screenSessions.filter((s) => s.needsReview).length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop Grouped Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200/80 bg-white lg:flex dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-xs ring-1 ring-slate-200/80">
            <img src="/icons/amanahku-logo.png" alt="Logo AmanahKu" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white">AMANAHKU PARENT</p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{state.family.name}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                {group.label}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'flex min-h-9 items-center justify-between rounded-xl px-3 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
                      )
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.to === '/parent' && pendingCount > 0 && <Badge variant="amber">{pendingCount}</Badge>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="space-y-3 border-t border-slate-100 p-4 dark:border-slate-800">
          <div className="flex items-center justify-between gap-1">
            <Badge variant={dataMode === 'mock' ? 'amber' : 'emerald'}>
              {dataMode === 'mock'
                ? 'Mode Mock Lokal'
                : cloudStatus === 'syncing'
                  ? 'Supabase · Sinkron...'
                  : cloudStatus === 'error'
                    ? 'Supabase · Offline'
                    : 'Supabase Live'}
            </Badge>
            {dataMode === 'mock' && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={resetSimulationZero}
                  title="Reset ke simulasi awal (0 poin & semua task todo)"
                  className="rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300"
                >
                  Simulasi 0
                </button>
                <button
                  type="button"
                  onClick={resetMockData}
                  title="Kembalikan semua data demo awal"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
            <MemberAvatar
              name={currentUser?.name ?? 'Ortu'}
              avatarColor={currentUser?.avatarColor}
              avatarUrl={currentUser?.avatarUrl}
              sizeClass="h-8 w-8 text-xs"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">{currentUser?.name}</p>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {currentUser?.email ?? currentUser?.role}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Keluar"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-800 dark:hover:bg-slate-700"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs" onClick={() => setDrawerOpen(false)} />
          <div className="fixed inset-y-0 left-0 flex w-72 flex-col bg-white shadow-xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 shadow-xs ring-1 ring-slate-200/80">
                  <img src="/icons/amanahku-logo.png" alt="Logo AmanahKu" className="h-full w-full object-contain" />
                </div>
                <span className="font-bold text-slate-900 dark:text-white">Menu Ortu</span>
              </div>
              <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-lg p-1.5 text-slate-500">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-4 overflow-y-auto p-3">
              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="space-y-1">
                  <p className="px-3 text-[10px] font-bold tracking-wider text-slate-400 uppercase">{group.label}</p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={() => setDrawerOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium',
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
                          )
                        }
                      >
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </NavLink>
                    );
                  })}
                </div>
              ))}
            </nav>
            <div className="border-t border-slate-100 p-3 dark:border-slate-800">
              <Button variant="outline" className="w-full" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Keluar / Ganti Profil
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md md:px-6 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 md:text-xl dark:text-white">{title}</h1>
              {subtitle && <p className="truncate text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {actions}
            <Button
              size="sm"
              variant="emerald"
              onClick={() => void handleInstall()}
              className="hidden sm:inline-flex"
              title="Install AmanahKu untuk akses cepat"
            >
              <Download className="h-3.5 w-3.5" />
              Install
            </Button>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-4 pb-28 md:p-6 lg:pb-8">{children}</main>
      </div>

      {/* Mobile Bottom Navigation dengan Tombol Tengah Menonjol */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 backdrop-blur-md lg:hidden dark:border-slate-800 dark:bg-slate-900/95">
        <div className="relative grid grid-cols-5 items-end gap-1 px-1.5 pb-1.5 pt-1">
          <NavLink
            to="/parent"
            end
            className={({ isActive }) =>
              cn(
                'flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium',
                isActive ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400',
              )
            }
          >
            <LayoutDashboard className="h-4 w-4" />
            Beranda
          </NavLink>

          <NavLink
            to="/parent/tasks"
            className={({ isActive }) =>
              cn(
                'flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium',
                isActive ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400',
              )
            }
          >
            <CheckSquare className="h-4 w-4" />
            Task
          </NavLink>

          {/* Center Floating Action */}
          <NavLink to="/parent/ibadah" className="flex flex-col items-center justify-center">
            <span className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg shadow-emerald-600/30 ring-4 ring-white dark:ring-slate-900">
              <MoonStar className="h-5 w-5" />
            </span>
            <span className="mt-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">Ibadah</span>
          </NavLink>

          <NavLink
            to="/parent/rewards"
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

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium text-slate-500 dark:text-slate-400"
          >
            <Menu className="h-4 w-4" />
            Lainnya
          </button>
        </div>
      </nav>
    </div>
  );
}
