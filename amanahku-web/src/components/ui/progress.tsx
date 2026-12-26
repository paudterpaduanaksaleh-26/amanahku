import * as ProgressPrimitive from '@radix-ui/react-progress';
import { cn } from '@/lib/utils';

export function Progress({ value, className, barClassName }: { value: number; className?: string; barClassName?: string }) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <ProgressPrimitive.Root
      value={safe}
      className={cn('relative h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800', className)}
    >
      <ProgressPrimitive.Indicator
        className={cn('h-full rounded-full bg-sky-600 transition-all', barClassName)}
        style={{ width: `${safe}%` }}
      />
    </ProgressPrimitive.Root>
  );
}
