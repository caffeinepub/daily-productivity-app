import { useMemo } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import CircularProgress from './CircularProgress';
import CelebrationAnimation from './CelebrationAnimation';
import { Skeleton } from '@/components/ui/skeleton';
import type { Task } from '../backend';

interface TaskCompletionTrackerProps {
  tasks: Task[];
  isLoading: boolean;
}

export default function TaskCompletionTracker({ tasks, isLoading }: TaskCompletionTrackerProps) {
  const { completed, total, percentage } = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.isCompleted).length;
    const percentage = total > 0 ? (completed / total) * 100 : 0;
    return { completed, total, percentage };
  }, [tasks]);

  const allDone = total > 0 && completed === total;

  return (
    <div className="glass-card rounded-2xl p-5 relative overflow-hidden">
      <CelebrationAnimation show={allDone} />
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Today's Progress</h3>

      {isLoading ? (
        <div className="flex items-center gap-4">
          <Skeleton className="w-[140px] h-[140px] rounded-full bg-white/5" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4 bg-white/5" />
            <Skeleton className="h-4 w-1/2 bg-white/5" />
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-5">
            <CircularProgress percentage={percentage} completed={completed} total={total} />
            <div className="flex-1">
              <p className="text-lg font-bold text-foreground">
                {completed} of {total} tasks
              </p>
              <p className="text-sm text-muted-foreground">
                {total === 0 ? 'No tasks today' : allDone ? '🎉 All done!' : `${total - completed} remaining`}
              </p>
              {allDone && total > 0 && (
                <p className="text-xs text-gold mt-1 font-medium animate-pulse">Amazing work today! 🔥</p>
              )}
            </div>
          </div>

          {tasks.length > 0 && (
            <div className="mt-4 space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {tasks.map(task => (
                <div key={String(task.id)} className="flex items-center gap-2 text-sm">
                  {task.isCompleted ? (
                    <CheckCircle2 size={14} className="text-gold flex-shrink-0" />
                  ) : (
                    <Circle size={14} className="text-muted-foreground/40 flex-shrink-0" />
                  )}
                  <span className={task.isCompleted ? 'line-through text-muted-foreground text-xs' : 'text-xs text-foreground'}>
                    {task.title}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
