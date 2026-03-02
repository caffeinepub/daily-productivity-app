import { useMemo } from 'react';
import { Flame, Trophy, Calendar, TrendingUp } from 'lucide-react';
import { useGetStreakData, useGetTasks } from '../hooks/useQueries';
import StreakCounter from '../components/StreakCounter';
import StreakHeatmap from '../components/StreakHeatmap';
import { Skeleton } from '@/components/ui/skeleton';

function getTodayDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function StreakPage() {
  const { data: streak, isLoading } = useGetStreakData();
  const today = getTodayDate();
  const { data: todayTasks = [] } = useGetTasks(today);

  // Build active dates set from last active date info
  const activeDates = useMemo(() => {
    const set = new Set<string>();
    if (!streak) return set;
    // Mark today if there are completed tasks
    if (todayTasks.some(t => t.isCompleted)) set.add(today);
    // Mark last active date
    if (streak.lastActiveDate) set.add(streak.lastActiveDate);
    // Fill in streak days going back
    const currentStreak = Number(streak.streak);
    for (let i = 0; i < currentStreak; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      set.add(key);
    }
    return set;
  }, [streak, todayTasks, today]);

  const currentStreak = Number(streak?.streak ?? 0);
  const longestStreak = Number(streak?.longestStreak ?? 0);
  const totalDaysActive = Number(streak?.totalDaysActive ?? 0);

  return (
    <div className="min-h-full px-4 lg:px-6 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-foreground">Streak Tracker</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Keep the momentum going!</p>
      </div>

      {/* Main Streak Card */}
      <div className="glass-card rounded-2xl p-8 mb-5 border border-gold/20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gold/5 via-transparent to-transparent pointer-events-none" />
        <div className="relative">
          {isLoading ? (
            <div className="flex justify-center">
              <Skeleton className="w-28 h-28 rounded-full bg-white/5" />
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <StreakCounter value={currentStreak} label="Current Streak" isMain />
              {currentStreak > 0 && (
                <p className="text-sm text-muted-foreground text-center">
                  {currentStreak === 1 ? "Great start! Keep going!" :
                   currentStreak < 7 ? "Building momentum! 💪" :
                   currentStreak < 30 ? "You're on fire! 🔥" :
                   "Legendary streak! 🏆"}
                </p>
              )}
              {currentStreak === 0 && (
                <p className="text-sm text-muted-foreground text-center">
                  Complete a task today to start your streak!
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-5">
        <div className="glass-card rounded-2xl p-5 flex flex-col items-center gap-2">
          <Trophy size={22} className="text-gold" />
          {isLoading ? (
            <Skeleton className="h-8 w-16 bg-white/5" />
          ) : (
            <StreakCounter value={longestStreak} label="Longest Streak" />
          )}
        </div>
        <div className="glass-card rounded-2xl p-5 flex flex-col items-center gap-2">
          <Calendar size={22} className="text-foreground/60" />
          {isLoading ? (
            <Skeleton className="h-8 w-16 bg-white/5" />
          ) : (
            <StreakCounter value={totalDaysActive} label="Total Active Days" />
          )}
        </div>
      </div>

      {/* Heatmap */}
      <div className="glass-card rounded-2xl p-5 mb-5">
        <StreakHeatmap activeDates={activeDates} />
      </div>

      {/* Motivation */}
      <div className="glass-card rounded-2xl p-5 border border-gold/10">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={16} className="text-gold" />
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Streak Tips</h3>
        </div>
        <ul className="space-y-2">
          {[
            'Complete at least one task every day to maintain your streak',
            'Morning tasks help set a productive tone for the day',
            'Even small wins count — consistency beats perfection',
          ].map((tip, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="text-gold mt-0.5">•</span>
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
