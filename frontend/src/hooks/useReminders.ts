import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import type { Task } from '../backend';

export function useReminders(tasks: Task[]) {
  const firedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const check = () => {
      const now = new Date();
      const hh = now.getHours().toString().padStart(2, '0');
      const mm = now.getMinutes().toString().padStart(2, '0');
      const currentTime = `${hh}:${mm}`;

      tasks.forEach(task => {
        if (!task.reminderEnabled || task.isCompleted || !task.scheduledTime) return;
        const key = `${task.id}-${task.scheduledTime}`;
        if (firedRef.current.has(key)) return;

        const taskTime = task.scheduledTime.slice(0, 5);
        if (taskTime === currentTime) {
          firedRef.current.add(key);
          toast(`⏰ Reminder: ${task.title}`, {
            description: `Scheduled for ${task.scheduledTime}`,
            duration: 10000,
          });
        }
      });
    };

    check();
    const interval = setInterval(check, 30000);
    return () => clearInterval(interval);
  }, [tasks]);
}

export function getUpcomingRemindersCount(tasks: Task[]): number {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return tasks.filter(task => {
    if (!task.reminderEnabled || task.isCompleted || !task.scheduledTime) return false;
    const parts = task.scheduledTime.split(':');
    if (parts.length < 2) return false;
    const taskMinutes = parseInt(parts[0]) * 60 + parseInt(parts[1]);
    return taskMinutes >= currentMinutes;
  }).length;
}
