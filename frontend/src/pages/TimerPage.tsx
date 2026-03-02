import { useState } from 'react';
import { Play, Pause, RotateCcw, Minimize2, Coffee, Settings, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTimerContext } from '../hooks/useTimer';
import type { TimerMode } from '../hooks/useTimer';

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

const MODES: { id: TimerMode; label: string; icon: React.ReactNode }[] = [
  { id: 'pomodoro', label: 'Pomodoro', icon: <Coffee size={14} /> },
  { id: 'custom', label: 'Custom', icon: <Settings size={14} /> },
  { id: 'stopwatch', label: 'Stopwatch', icon: <Zap size={14} /> },
];

export default function TimerPage() {
  const {
    mode, phase, isRunning, elapsed, totalSeconds,
    customMinutes, customSeconds, pomodoroCount,
    showFloating, setMode, start, pause, reset,
    setCustomTime, setShowFloating, setIsMinimized,
  } = useTimerContext();

  const [inputMins, setInputMins] = useState(String(customMinutes));
  const [inputSecs, setInputSecs] = useState(String(customSeconds).padStart(2, '0'));

  const displayTime = formatTime(elapsed);
  const percentage = mode === 'stopwatch' ? 0 : totalSeconds > 0 ? ((totalSeconds - elapsed) / totalSeconds) * 100 : 0;
  const radius = 110;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const handleSetCustom = () => {
    const m = Math.max(0, Math.min(99, parseInt(inputMins) || 0));
    const s = Math.max(0, Math.min(59, parseInt(inputSecs) || 0));
    setCustomTime(m, s);
  };

  const handleFloating = () => {
    setShowFloating(true);
    setIsMinimized(false);
  };

  return (
    <div className="min-h-full px-4 lg:px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-foreground">Timer</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Stay focused and productive</p>
        </div>
        {!showFloating && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleFloating}
            className="text-muted-foreground hover:text-gold hover:bg-gold/10 gap-1.5 text-xs"
          >
            <Minimize2 size={13} />
            Float Timer
          </Button>
        )}
      </div>

      {/* Mode Selector */}
      <div className="glass-card rounded-2xl p-1.5 flex gap-1 mb-6">
        {MODES.map(({ id, label, icon }) => (
          <button
            key={id}
            onClick={() => setMode(id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              mode === id
                ? 'bg-gold text-navy shadow-gold-glow'
                : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
            }`}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>

      {/* Timer Display */}
      <div className="glass-card rounded-2xl p-8 mb-5 flex flex-col items-center border border-gold/10">
        {mode === 'pomodoro' && (
          <div className="flex items-center gap-2 mb-4">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              phase === 'work' ? 'bg-gold/20 text-gold border border-gold/30' : 'bg-green-500/20 text-green-400 border border-green-500/30'
            }`}>
              {phase === 'work' ? '🍅 Work Session' : '☕ Break Time'}
            </span>
            {pomodoroCount > 0 && (
              <span className="text-xs text-muted-foreground">#{pomodoroCount + 1}</span>
            )}
          </div>
        )}

        {/* Circular Timer */}
        <div className="relative flex items-center justify-center mb-6">
          <svg width="260" height="260" className="-rotate-90">
            <circle cx="130" cy="130" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
            {mode !== 'stopwatch' && (
              <circle
                cx="130" cy="130" r={radius}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
              />
            )}
            {mode === 'stopwatch' && (
              <circle
                cx="130" cy="130" r={radius}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${(elapsed % 60) / 60 * circumference} ${circumference}`}
                style={{ transition: 'stroke-dasharray 0.5s ease' }}
              />
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-mono font-black text-gold tracking-tight">{displayTime}</span>
            {mode !== 'stopwatch' && totalSeconds > 0 && (
              <span className="text-xs text-muted-foreground mt-1">{Math.round(percentage)}% complete</span>
            )}
            {mode === 'stopwatch' && (
              <span className="text-xs text-muted-foreground mt-1">elapsed</span>
            )}
          </div>
        </div>

        {/* Custom Time Input */}
        {mode === 'custom' && !isRunning && (
          <div className="flex items-end gap-3 mb-4">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Minutes</Label>
              <Input
                type="number"
                min="0"
                max="99"
                value={inputMins}
                onChange={e => setInputMins(e.target.value)}
                onBlur={handleSetCustom}
                className="w-20 text-center bg-white/5 border-white/10 focus:border-gold/50 text-foreground font-mono"
              />
            </div>
            <span className="text-2xl font-bold text-muted-foreground mb-2">:</span>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Seconds</Label>
              <Input
                type="number"
                min="0"
                max="59"
                value={inputSecs}
                onChange={e => setInputSecs(e.target.value)}
                onBlur={handleSetCustom}
                className="w-20 text-center bg-white/5 border-white/10 focus:border-gold/50 text-foreground font-mono"
              />
            </div>
            <Button
              onClick={handleSetCustom}
              size="sm"
              className="mb-0.5 bg-gold/20 text-gold border border-gold/30 hover:bg-gold/30 text-xs"
            >
              Set
            </Button>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={reset}
            className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all border border-white/10"
          >
            <RotateCcw size={18} />
          </button>
          <button
            onClick={isRunning ? pause : start}
            className="px-8 py-3 rounded-2xl bg-gold text-navy font-bold text-base hover:bg-gold/90 transition-all shadow-gold-glow flex items-center gap-2"
          >
            {isRunning ? <Pause size={20} /> : <Play size={20} />}
            {isRunning ? 'Pause' : 'Start'}
          </button>
        </div>
      </div>

      {/* Pomodoro Info */}
      {mode === 'pomodoro' && (
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Pomodoro Technique</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-gold/10 border border-gold/20">
              <p className="text-gold font-bold text-lg">25 min</p>
              <p className="text-xs text-muted-foreground">Focus session</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <p className="text-foreground font-bold text-lg">5 min</p>
              <p className="text-xs text-muted-foreground">Short break</p>
            </div>
          </div>
          {pomodoroCount > 0 && (
            <p className="text-sm text-muted-foreground mt-3">
              🍅 Completed: <span className="text-gold font-semibold">{pomodoroCount} pomodoro{pomodoroCount !== 1 ? 's' : ''}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
