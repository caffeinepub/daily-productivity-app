import { useState } from 'react';
import { Clock, Edit2, Trash2, Bell, BellOff, CheckCircle2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import type { Task } from '../backend';
import { useMarkTaskComplete, useDeleteTask } from '../hooks/useQueries';
import { toast } from 'sonner';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
}

export default function TaskCard({ task, onEdit }: TaskCardProps) {
  const [completing, setCompleting] = useState(false);
  const markComplete = useMarkTaskComplete();
  const deleteTask = useDeleteTask();

  const handleComplete = async () => {
    if (task.isCompleted || completing) return;
    setCompleting(true);
    try {
      await markComplete.mutateAsync({ taskId: task.id, date: task.date });
      toast.success('Task completed! 🎉');
    } catch {
      toast.error('Failed to complete task');
    } finally {
      setCompleting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTask.mutateAsync({ taskId: task.id, date: task.date });
      toast.success('Task deleted');
    } catch {
      toast.error('Failed to delete task');
    }
  };

  return (
    <div
      className={`glass-card rounded-2xl p-4 transition-all duration-300 hover:translate-y-[-2px] hover:shadow-gold-glow group ${
        task.isCompleted ? 'opacity-60' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5">
          {task.isCompleted ? (
            <CheckCircle2 size={20} className="text-gold" />
          ) : (
            <Checkbox
              checked={task.isCompleted}
              onCheckedChange={handleComplete}
              disabled={completing}
              className="border-white/30 data-[state=checked]:bg-gold data-[state=checked]:border-gold"
            />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`font-semibold text-sm leading-snug ${task.isCompleted ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
            {task.title}
          </p>
          {task.description && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
          )}
          <div className="flex items-center gap-3 mt-2">
            {task.scheduledTime && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock size={11} />
                {task.scheduledTime}
              </span>
            )}
            {task.reminderEnabled ? (
              <span className="flex items-center gap-1 text-xs text-gold/70">
                <Bell size={11} />
                Reminder on
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs text-muted-foreground/50">
                <BellOff size={11} />
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {!task.isCompleted && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-gold hover:bg-gold/10"
              onClick={() => onEdit(task)}
            >
              <Edit2 size={13} />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={handleDelete}
            disabled={deleteTask.isPending}
          >
            <Trash2 size={13} />
          </Button>
        </div>
      </div>
    </div>
  );
}
