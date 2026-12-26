import { cn } from '@/lib/utils';

export function MemberAvatar({
  name,
  avatarColor,
  avatarUrl,
  sizeClass = 'h-9 w-9 text-sm',
  roundedClass = 'rounded-full',
}: {
  name: string;
  avatarColor?: string;
  avatarUrl?: string;
  sizeClass?: string;
  roundedClass?: string;
}) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className={cn('shrink-0 object-cover ring-1 ring-slate-200 dark:ring-slate-700', sizeClass, roundedClass)}
      />
    );
  }

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center font-bold text-white',
        avatarColor ?? 'bg-sky-600',
        sizeClass,
        roundedClass,
      )}
    >
      {name.slice(0, 1).toUpperCase()}
    </div>
  );
}
