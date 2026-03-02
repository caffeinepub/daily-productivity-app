import { useEffect, useState } from 'react';
import { Flame } from 'lucide-react';

interface StreakCounterProps {
  value: number;
  label: string;
  isMain?: boolean;
}

export default function StreakCounter({ value, label, isMain = false }: StreakCounterProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (value === 0) { setDisplayValue(0); return; }
    let start = 0;
    const step = Math.ceil(value / 20);
    const timer = setInterval(() => {
      start += step;
      if (start >= value) { setDisplayValue(value); clearInterval(timer); }
      else setDisplayValue(start);
    }, 50);
    return () => clearInterval(timer);
  }, [value]);

  if (isMain) {
    return (
      <div className="flex flex-col items-center gap-2">
        <div className="relative">
          <div className="w-28 h-28 rounded-full bg-gold/10 border-2 border-gold/30 flex items-center justify-center">
            <span className="text-4xl font-black text-gold">{displayValue}</span>
          </div>
          <Flame size={24} className="absolute -top-2 -right-2 text-gold animate-pulse" />
        </div>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-2xl font-bold text-foreground">{displayValue}</span>
      <p className="text-xs text-muted-foreground text-center">{label}</p>
    </div>
  );
}
