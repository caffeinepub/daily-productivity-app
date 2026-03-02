import { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode, createElement } from 'react';

export type TimerMode = 'pomodoro' | 'custom' | 'stopwatch';
export type TimerPhase = 'work' | 'break';

interface TimerState {
  mode: TimerMode;
  phase: TimerPhase;
  isRunning: boolean;
  elapsed: number; // seconds elapsed (stopwatch) or seconds remaining (countdown)
  customMinutes: number;
  customSeconds: number;
  pomodoroCount: number;
  isMinimized: boolean;
  showFloating: boolean;
}

interface TimerContextValue extends TimerState {
  setMode: (mode: TimerMode) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  setCustomTime: (minutes: number, seconds: number) => void;
  setIsMinimized: (v: boolean) => void;
  setShowFloating: (v: boolean) => void;
  totalSeconds: number;
}

const POMODORO_WORK = 25 * 60;
const POMODORO_BREAK = 5 * 60;

const TimerContext = createContext<TimerContextValue | undefined>(undefined);

function playChime() {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    oscillator.frequency.setValueAtTime(880, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.5);
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 1);
  } catch {
    // Audio not available
  }
}

export function TimerProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<TimerMode>('pomodoro');
  const [phase, setPhase] = useState<TimerPhase>('work');
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(POMODORO_WORK);
  const [customMinutes, setCustomMinutes] = useState(5);
  const [customSeconds, setCustomSeconds] = useState(0);
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);
  const [showFloating, setShowFloating] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const getTotalSeconds = useCallback(() => {
    if (mode === 'pomodoro') return phase === 'work' ? POMODORO_WORK : POMODORO_BREAK;
    if (mode === 'custom') return customMinutes * 60 + customSeconds;
    return 0;
  }, [mode, phase, customMinutes, customSeconds]);

  const totalSeconds = getTotalSeconds();

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    intervalRef.current = setInterval(() => {
      setElapsed(prev => {
        if (mode === 'stopwatch') return prev + 1;
        if (prev <= 1) {
          clearTimer();
          setIsRunning(false);
          playChime();
          if (mode === 'pomodoro') {
            setPhase(p => {
              const next = p === 'work' ? 'break' : 'work';
              if (p === 'work') setPomodoroCount(c => c + 1);
              setElapsed(next === 'work' ? POMODORO_WORK : POMODORO_BREAK);
              return next;
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return clearTimer;
  }, [isRunning, mode, clearTimer]);

  const setMode = useCallback((m: TimerMode) => {
    clearTimer();
    setIsRunning(false);
    setModeState(m);
    setPhase('work');
    setPomodoroCount(0);
    if (m === 'pomodoro') setElapsed(POMODORO_WORK);
    else if (m === 'custom') setElapsed(customMinutes * 60 + customSeconds);
    else setElapsed(0);
  }, [clearTimer, customMinutes, customSeconds]);

  const start = useCallback(() => setIsRunning(true), []);
  const pause = useCallback(() => { clearTimer(); setIsRunning(false); }, [clearTimer]);

  const reset = useCallback(() => {
    clearTimer();
    setIsRunning(false);
    if (mode === 'pomodoro') { setElapsed(POMODORO_WORK); setPhase('work'); }
    else if (mode === 'custom') setElapsed(customMinutes * 60 + customSeconds);
    else setElapsed(0);
  }, [clearTimer, mode, customMinutes, customSeconds]);

  const setCustomTime = useCallback((mins: number, secs: number) => {
    setCustomMinutes(mins);
    setCustomSeconds(secs);
    if (mode === 'custom') setElapsed(mins * 60 + secs);
  }, [mode]);

  const value: TimerContextValue = {
    mode, phase, isRunning, elapsed, customMinutes, customSeconds,
    pomodoroCount, isMinimized, showFloating, totalSeconds,
    setMode, start, pause, reset, setCustomTime,
    setIsMinimized, setShowFloating,
  };

  return createElement(TimerContext.Provider, { value }, children);
}

export function useTimerContext() {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error('useTimerContext must be used within TimerProvider');
  return ctx;
}
