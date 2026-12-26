import { Download, KeyRound, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MemberAvatar } from '@/components/ui/member-avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import { useAppData } from '@/lib/data/DataContext';
import { cn } from '@/lib/utils';

export function LoginPage() {
  const { state, children, loginParent, loginChild, dataMode, cloudStatus, familyKey, setFamilyKey } = useAppData();
  const navigate = useNavigate();
  const { canPrompt, isInstalled, triggerInstall } = usePwaInstall();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedChildId, setSelectedChildId] = useState(children[0]?.id ?? '');
  const [pin, setPin] = useState('');
  const [editingKey, setEditingKey] = useState(false);
  const [keyInput, setKeyInput] = useState(familyKey);

  const handleParentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginParent(email, password)) {
      navigate('/parent');
    } else {
      setPassword('');
    }
  };

  const handleChildSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginChild(selectedChildId, pin)) {
      navigate('/child');
    } else {
      setPin('');
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md space-y-5">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-md shadow-emerald-600/10 ring-1 ring-slate-200/80">
            <img src="/icons/amanahku-logo.png" alt="Logo AmanahKu" className="h-full w-full object-contain" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">AmanahKu</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {state.family.name} · Jaga amanah, tumbuh mandiri
          </p>
        </div>

        <div className="bento-card p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <Badge variant="emerald">
              <Smartphone className="h-3 w-3" />
              Perangkat Terpasang
            </Badge>
            <Badge variant={dataMode === 'mock' ? 'amber' : 'emerald'}>
              {dataMode === 'mock'
                ? 'Demo Mock'
                : cloudStatus === 'syncing'
                  ? 'Supabase · Sinkron...'
                  : cloudStatus === 'error'
                    ? 'Supabase · Offline'
                    : 'Supabase Live'}
            </Badge>
          </div>

          <Tabs defaultValue="parent" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="parent">
                <ShieldCheck className="h-3.5 w-3.5" />
                Ortu / Wali
              </TabsTrigger>
              <TabsTrigger value="child">
                <KeyRound className="h-3.5 w-3.5" />
                Profil Anak
              </TabsTrigger>
            </TabsList>

            <TabsContent value="parent">
              <form onSubmit={handleParentSubmit} className="space-y-3 pt-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Email Ortu / Wali</label>
                  <Input
                    type="email"
                    placeholder="Contoh: ayah@keluargahanan.id"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Kata Sandi</label>
                  <Input
                    type="password"
                    placeholder="Masukkan kata sandi"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" size="lg">
                  Masuk Dashboard Ortu
                </Button>
                {dataMode === 'mock' && (
                  <p className="text-center text-[11px] text-slate-500">
                    Mode mock: langsung klik masuk untuk mencoba Dashboard Bento Ortu.
                  </p>
                )}
              </form>
            </TabsContent>

            <TabsContent value="child">
              <form onSubmit={handleChildSubmit} className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-2.5">
                  {children.map((child) => (
                    <button
                      key={child.id}
                      type="button"
                      onClick={() => setSelectedChildId(child.id)}
                      className={cn(
                        'flex flex-col items-center gap-2 rounded-2xl border p-3 transition-all',
                        selectedChildId === child.id
                          ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-500/20 dark:bg-sky-500/10'
                          : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900',
                      )}
                    >
                      <MemberAvatar
                        name={child.name}
                        avatarColor={child.avatarColor}
                        avatarUrl={child.avatarUrl}
                        sizeClass="h-11 w-11 text-base"
                      />
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">{child.name}</span>
                    </button>
                  ))}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-300">PIN 6 Digit</label>
                  <Input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="••••••"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="text-center text-lg font-bold tracking-[0.4em]"
                    required
                  />
                </div>

                <Button type="submit" variant="emerald" className="w-full" size="lg">
                  Masuk
                </Button>
                {dataMode === 'mock' && (
                  <p className="text-center text-[11px] text-slate-500">
                    PIN Demo — Nadia: <code className="font-semibold">123456</code> · Rafi: <code className="font-semibold">654321</code>
                  </p>
                )}
              </form>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-2 text-center">
          <p className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Kode Pairing Keluarga:{' '}
            <strong className="text-slate-600 dark:text-slate-300">
              {dataMode === 'supabase' ? familyKey : state.family.pairingCode}
            </strong>
            {dataMode === 'supabase' && (
              <button
                type="button"
                onClick={() => {
                  setKeyInput(familyKey);
                  setEditingKey((v) => !v);
                }}
                className="ml-1 font-semibold text-emerald-600 hover:underline"
              >
                {editingKey ? 'Tutup' : 'Ubah'}
              </button>
            )}
          </p>
          {dataMode === 'supabase' && editingKey && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setFamilyKey(keyInput);
                setEditingKey(false);
              }}
              className="mx-auto flex max-w-xs items-center gap-2"
            >
              <Input
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="Contoh: AMN-7429"
                className="h-8 text-xs uppercase"
              />
              <Button type="submit" size="sm" variant="emerald" className="h-8">
                Hubungkan
              </Button>
            </form>
          )}
          {!isInstalled && (
            <div>
              <Button
                type="button"
                size="sm"
                variant={canPrompt ? 'emerald' : 'outline'}
                onClick={() => void triggerInstall()}
                className="rounded-full"
              >
                <Download className="h-3.5 w-3.5" />
                Install Aplikasi AmanahKu
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
