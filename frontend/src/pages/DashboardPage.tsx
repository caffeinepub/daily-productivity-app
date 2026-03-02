import { useMemo } from 'react';
import { useGetTasks, useGetStreakData } from '../hooks/useQueries';
import { useReminders } from '../hooks/useReminders';
import DailyQuoteCard from '../components/DailyQuoteCard';
import TaskCompletionTracker from '../components/TaskCompletionTracker';
import StreakCounter from '../components/StreakCounter';
import { Flame, Calendar, TrendingUp, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from '@tanstack/react-router';
import { Skeleton } from '@/components/ui/skeleton';

function getTodayDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function DashboardPage() {
  const today = getTodayDate();
  const { data: tasks = [], isLoading: tasksLoading } = useGetTasks(today);
  const { data: streak, isLoading: streakLoading } = useGetStreakData();

  useReminders(tasks);

  const upcomingTasks = useMemo(() =>
    tasks.filter(t => !t.isCompleted).slice(0, 4),
    [tasks]
  );

  return (
    <div className="min-h-full">
      {/* Hero Banner */}
      <div className="relative h-48 overflow-hidden">
        <img
          src="/assets/generated/hero-bg.dim_1920x400.png"
          alt="Hero"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background" />
        <div className="absolute inset-0 flex items-end px-6 pb-6">
          <div>
            <h2 className="text-2xl font-black text-foreground">
              Good {getGreeting()},{' '}
              <span className="text-gold">Champion! 👋</span>
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 lg:px-6 py-6 space-y-6">
        {/* Quote */}
        <DailyQuoteCard />

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3">
          {streakLoading ? (
            <>
              <Skeleton className="h-24 rounded-2xl bg-white/5" />
              <Skeleton className="h-24 rounded-2xl bg-white/5" />
              <Skeleton className="h-24 rounded-2xl bg-white/5" />
            </>
          ) : (
            <>
              <div className="glass-card rounded-2xl p-4 flex flex-col items-center gap-1 border border-gold/20">
                <Flame size={20} className="text-gold" />
                <span className="text-2xl font-black text-gold">{Number(streak?.streak ?? 0)}</span>
                <span className="text-[10px] text-muted-foreground text-center">Day Streak</span>
              </div>
              <div className="glass-card rounded-2xl p-4 flex flex-col items-center gap-1">
                <TrendingUp size={20} className="text-foreground/60" />
                <span className="text-2xl font-black text-foreground">{Number(streak?.longestStreak ?? 0)}</span>
                <span className="text-[10px] text-muted-foreground text-center">Best Streak</span>
              </div>
              <div className="glass-card rounded-2xl p-4 flex flex-col items-center gap-1">
                <Calendar size={20} className="text-foreground/60" />
                <span className="text-2xl font-black text-foreground">{Number(streak?.totalDaysActive ?? 0)}</span>
                <span className="text-[10px] text-muted-foreground text-center">Active Days</span>
              </div>
            </>
          )}
        </div>

        {/* Main Grid */}
        <div className="grid lg:grid-cols-2 gap-5">
          <TaskCompletionTracker tasks={tasks} isLoading={tasksLoading} />

          {/* Upcoming Tasks */}
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Upcoming Tasks</h3>
              <Link to="/schedule">
                <Button variant="ghost" size="sm" className="h-7 px-3 text-xs text-gold hover:bg-gold/10 gap-1">
                  <Plus size={12} />
                  Add Task
                </Button>
              </Link>
            </div>
            {tasksLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 rounded-xl bg-white/5" />)}
              </div>
            ) : upcomingTasks.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground text-sm">No pending tasks today</p>
                <Link to="/schedule">
                  <Button size="sm" className="mt-3 bg-gold text-navy hover:bg-gold/90 text-xs">
                    Schedule Tasks
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {upcomingTasks.map(task => (
                  <div key={String(task.id)} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/8 transition-colors">
                    <div className="w-2 h-2 rounded-full bg-gold flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{task.title}</p>
                      {task.scheduledTime && (
                        <p className="text-xs text-muted-foreground">{task.scheduledTime}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
