import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  endsAtIso: string;
  compact?: boolean;
}

function computeRemaining(endsAtIso: string) {
  const diff = Math.max(0, new Date(endsAtIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { diff, days, hours, minutes, seconds };
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function CountdownTimer({ endsAtIso, compact = false }: CountdownTimerProps) {
  const [time, setTime] = useState(() => computeRemaining(endsAtIso));

  useEffect(() => {
    setTime(computeRemaining(endsAtIso));
    const timer = window.setInterval(() => {
      setTime(computeRemaining(endsAtIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [endsAtIso]);

  if (compact) {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-amber-300 tabular-nums">
        <Clock className="h-3.5 w-3.5 text-amber-400" />
        {time.days}d {pad(time.hours)}:{pad(time.minutes)}:{pad(time.seconds)}
      </span>
    );
  }

  const units = [
    { label: 'DAYS', value: pad(time.days) },
    { label: 'HRS', value: pad(time.hours) },
    { label: 'MIN', value: pad(time.minutes) },
    { label: 'SEC', value: pad(time.seconds) },
  ];

  return (
    <div className="inline-flex items-center gap-2" aria-label="Tournament countdown timer">
      {units.map((unit) => (
        <div
          key={unit.label}
          className="flex min-w-[54px] flex-col items-center rounded-xl border border-slate-800 bg-slate-950/90 px-2.5 py-1.5"
        >
          <span
            key={unit.value}
            className="previs-digit-tick font-mono text-lg font-bold tracking-tight text-slate-100 tabular-nums sm:text-xl"
          >
            {unit.value}
          </span>
          <span className="text-[10px] font-semibold tracking-wider text-slate-400">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}
