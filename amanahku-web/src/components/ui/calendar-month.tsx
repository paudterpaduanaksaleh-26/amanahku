import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn, todayIsoDate } from '@/lib/utils';

export interface CalendarDateMarkers {
  hasTask?: boolean;
  hasIbadah?: boolean;
  hasViolation?: boolean;
}

const DAY_HEADERS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function toIso(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function CalendarMonth({
  selectedDate,
  onSelectDate,
  markersByDate = {},
}: {
  selectedDate: string;
  onSelectDate: (isoDate: string) => void;
  markersByDate?: Record<string, CalendarDateMarkers>;
}) {
  const today = todayIsoDate();
  const initialDate = useMemo(() => {
    const parsed = new Date(`${selectedDate}T00:00:00`);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [selectedDate]);

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < firstDay; i++) {
      list.push({ day: null, iso: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      list.push({ day: d, iso: toIso(viewYear, viewMonth, d) });
    }
    return list;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const jumpToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onSelectDate(today);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Button type="button" variant="outline" size="icon" className="h-8 w-8" onClick={goPrevMonth} aria-label="Bulan sebelumnya">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-36 text-center text-sm font-bold capitalize text-slate-900 dark:text-white">
            {monthTitle}
          </span>
          <Button type="button" variant="outline" size="icon" className="h-8 w-8" onClick={goNextMonth} aria-label="Bulan berikutnya">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <Button type="button" variant="outline" size="sm" className="h-8 text-xs" onClick={jumpToday}>
          Hari Ini
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {DAY_HEADERS.map((d) => (
          <div key={d} className="py-1 text-[11px] font-bold text-slate-400 dark:text-slate-500">
            {d}
          </div>
        ))}

        {cells.map((c, idx) => {
          if (!c.day || !c.iso) {
            return <div key={`empty-${idx}`} className="h-10" />;
          }
          const isSelected = c.iso === selectedDate;
          const isToday = c.iso === today;
          const marker = markersByDate[c.iso];
          return (
            <button
              key={c.iso}
              type="button"
              onClick={() => onSelectDate(c.iso!)}
              className={cn(
                'flex h-10 flex-col items-center justify-center rounded-xl text-xs font-semibold transition',
                isSelected
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : isToday
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-400 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
              )}
            >
              <span>{c.day}</span>
              <span className="mt-0.5 flex h-1.5 items-center gap-0.5">
                {marker?.hasTask && (
                  <span className={cn('h-1 w-1 rounded-full', isSelected ? 'bg-white' : 'bg-emerald-500')} />
                )}
                {marker?.hasIbadah && (
                  <span className={cn('h-1 w-1 rounded-full', isSelected ? 'bg-lime-300' : 'bg-amber-500')} />
                )}
                {marker?.hasViolation && (
                  <span className={cn('h-1 w-1 rounded-full', isSelected ? 'bg-rose-200' : 'bg-rose-500')} />
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-2 text-[10px] text-slate-500 dark:border-slate-800">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> Task / Poin
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-amber-500" /> Ibadah / Ngaji
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-rose-500" /> Pelanggaran
        </span>
      </div>
    </div>
  );
}
