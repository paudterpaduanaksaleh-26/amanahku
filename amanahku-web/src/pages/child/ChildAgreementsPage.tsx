import { CheckCircle2, FileSignature } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { ChildShell } from '@/components/layout/ChildShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppData } from '@/lib/data/DataContext';

export function ChildAgreementsPage() {
  const { state, currentUser, signAgreement } = useAppData();
  const me = currentUser ?? state.members.find((m) => m.role === 'child')!;
  const signedSet = new Set(state.agreement.signedMemberIds);
  const mySigned = signedSet.has(me.id);
  const [pin, setPin] = useState('');

  const handleSign = (e: React.FormEvent) => {
    e.preventDefault();
    if (me.pin && pin !== me.pin) {
      toast.error('PIN 6 digit tidak cocok.');
      return;
    }
    signAgreement(me.id);
    setPin('');
  };

  return (
    <ChildShell title="Kesepakatan Keluarga">
      <div className="bento-card space-y-5 p-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <FileSignature className="h-5 w-5 text-sky-600" />
            Aturan Bersama (v{state.agreement.version})
          </h2>
          <Badge variant={mySigned ? 'emerald' : 'amber'}>{mySigned ? 'Sudah Setuju' : 'Belum Setuju'}</Badge>
        </div>

        <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
          {state.agreement.rules.map((rule, idx) => (
            <li key={idx} className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[11px] font-bold text-white">
                {idx + 1}
              </span>
              <span>{rule}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-2">
          {state.members.map((m) => (
            <Badge key={m.id} variant={signedSet.has(m.id) ? 'emerald' : 'slate'}>
              {signedSet.has(m.id) && <CheckCircle2 className="h-3 w-3" />}
              {m.name}
            </Badge>
          ))}
        </div>

        {!mySigned && (
          <form onSubmit={handleSign} className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Masukkan PIN 6 digit kamu untuk menyetujui kesepakatan ini:
            </label>
            <div className="flex gap-2">
              <Input
                type="password"
                inputMode="numeric"
                maxLength={6}
                placeholder="••••••"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="max-w-44 text-center tracking-widest"
                required
              />
              <Button type="submit" variant="emerald">Saya Setuju</Button>
            </div>
          </form>
        )}
      </div>
    </ChildShell>
  );
}
