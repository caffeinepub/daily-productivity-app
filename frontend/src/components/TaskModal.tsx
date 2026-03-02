import { useEffect, useState } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import type { Task } from '../backend';
import { useCreateTask, useUpdateTask } from '../hooks/useQueries';
import { toast } from 'sonner';

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  editTask?: Task | null;
  defaultDate: string;
}

export default function TaskModal({ open, onClose, editTask, defaultDate }: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [date, setDate] = useState(defaultDate);

  const createTask = useCreateTask();
  const updateTask = useUpdateTask();

  useEffect(() => {
    if (editTask) {
      setTitle(editTask.title);
      setDescription(editTask.description);
      setScheduledTime(editTask.scheduledTime);
      setReminderEnabled(editTask.reminderEnabled);
      setDate(editTask.date);
    } else {
      setTitle('');
      setDescription('');
      setScheduledTime('');
      setReminderEnabled(false);
      setDate(defaultDate);
    }
  }, [editTask, defaultDate, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { toast.error('Title is required'); return; }
    try {
      if (editTask) {
        await updateTask.mutateAsync({
          taskId: editTask.id,
          title: title.trim(),
          description: description.trim(),
          scheduledTime,
          reminderEnabled,
          date,
        });
        toast.success('Task updated!');
      } else {
        await createTask.mutateAsync({
          title: title.trim(),
          description: description.trim(),
          scheduledTime,
          reminderEnabled,
          date,
        });
        toast.success('Task created!');
      }
      onClose();
    } catch {
      toast.error('Failed to save task');
    }
  };

  const isPending = createTask.isPending || updateTask.isPending;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="glass-card border-white/10 text-foreground max-w-md">
        <DialogHeader>
          <DialogTitle className="text-gold">{editTask ? 'Edit Task' : 'New Task'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm text-muted-foreground">Title *</Label>
            <Input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Task title..."
              className="bg-white/5 border-white/10 focus:border-gold/50 text-foreground"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm text-muted-foreground">Description</Label>
            <Textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Optional description..."
              rows={3}
              className="bg-white/5 border-white/10 focus:border-gold/50 text-foreground resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-sm text-muted-foreground">Time</Label>
              <Input
                type="time"
                value={scheduledTime}
                onChange={e => setScheduledTime(e.target.value)}
                className="bg-white/5 border-white/10 focus:border-gold/50 text-foreground"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm text-muted-foreground">Date</Label>
              <Input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="bg-white/5 border-white/10 focus:border-gold/50 text-foreground"
              />
            </div>
          </div>
          <div className="flex items-center justify-between py-2 px-3 rounded-xl bg-white/5 border border-white/10">
            <div>
              <p className="text-sm font-medium">Reminder</p>
              <p className="text-xs text-muted-foreground">Get notified at scheduled time</p>
            </div>
            <Switch
              checked={reminderEnabled}
              onCheckedChange={setReminderEnabled}
              className="data-[state=checked]:bg-gold"
            />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={onClose} className="text-muted-foreground">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-gold text-navy font-semibold hover:bg-gold/90"
            >
              {isPending ? 'Saving...' : editTask ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
