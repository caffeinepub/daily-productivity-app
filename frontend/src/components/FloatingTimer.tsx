import { useTimerContext } from '../hooks/useTimer';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, Timer } from 'lucide-react';
import { Link } from '@tanstack/react-router';

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function FloatingTimer() {
  const { mode, elapsed, isRunning, showFloating, isMinimized, start, pause, reset, setIsMinimized } = useTimerContext();

  if (!showFloating) return null;

  const displayTime = mode === 'stopwatch' ? formatTime(elapsed) : formatTime(elapsed);

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setIsMinimized(false)}
          className="glass-card rounded-2xl px-4 py-2 flex items-center gap-2 border border-gold/30 shadow-gold-glow hover:border-gold/60 transition-all"
        >
          <Timer size={14} className="text-gold" />
          <span className="text-sm font-mono font-bold text-gold">{displayTime}</span>
          {isRunning && <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />}
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="glass-card rounded-2xl p-4 border border-gold/30 shadow-gold-glow w-52">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <Timer size={13} className="text-gold" />
            <span className="text-xs font-semibold text-gold uppercase tracking-wide">{mode}</span>
          </div>
          <div className="flex items-center gap-1">
            <Link to="/timer">
              <button className="text-muted-foreground hover:text-foreground p-0.5">
                <Maximize2 size={12} />
              </button>
            </Link>
            <button
              onClick={() => setIsMinimized(true)}
              className="text-muted-foreground hover:text-foreground p-0.5"
            >
              <Minimize2 size={12} />
            </button>
          </div>
        </div>
        <div className="text-center mb-3">
          <span className="text-3xl font-mono font-black text-gold">{displayTime}</span>
        </div>
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={reset}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all"
          >
            <RotateCcw size={14} />
          </button>
          <button
            onClick={isRunning ? pause : start}
            className="px-4 py-2 rounded-xl bg-gold text-navy font-bold text-sm hover:bg-gold/90 transition-all flex items-center gap-1.5"
          >
            {isRunning ? <Pause size={14} /> : <Play size={14} />}
            {isRunning ? 'Pause' : 'Start'}
          </button>
        </div>
      </div>
    </div>
  );
}
