import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, Sun, Sunset, Moon, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import { useGetTasks } from '../hooks/useQueries';
import { useReminders } from '../hooks/useReminders';
import type { Task } from '../backend';

function formatDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function groupTasks(tasks: Task[]) {
  const morning: Task[] = [];
  const afternoon: Task[] = [];
  const evening: Task[] = [];
  const allDay: Task[] = [];

  tasks.forEach(task => {
    if (!task.scheduledTime) { allDay.push(task); return; }
    const hour = parseInt(task.scheduledTime.split(':')[0] ?? '0');
    if (hour < 12) morning.push(task);
    else if (hour < 18) afternoon.push(task);
    else evening.push(task);
  });

  return { morning, afternoon, evening, allDay };
}

interface SectionProps {
  title: string;
  icon: React.ReactNode;
  tasks: Task[];
  onEdit: (task: Task) => void;
  isLoading: boolean;
}

function TaskSection({ title, icon, tasks, onEdit, isLoading }: SectionProps) {
  if (!isLoading && tasks.length === 0) return null;
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-gold">{icon}</span>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{title}</h3>
        {!isLoading && <span className="text-xs text-muted-foreground">({tasks.length})</span>}
      </div>
      <div className="space-y-2">
        {isLoading ? (
          <>
            <Skeleton className="h-16 rounded-2xl bg-white/5" />
            <Skeleton className="h-16 rounded-2xl bg-white/5" />
          </>
        ) : (
          tasks.map(task => <TaskCard key={String(task.id)} task={task} onEdit={onEdit} />)
        )}
      </div>
    </div>
  );
}

export default function SchedulePage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);

  const dateStr = formatDate(selectedDate);
  const { data: tasks = [], isLoading } = useGetTasks(dateStr);
  useReminders(tasks);

  const { morning, afternoon, evening, allDay } = useMemo(() => groupTasks(tasks), [tasks]);

  const navigateDate = (delta: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + delta);
    setSelectedDate(d);
  };

  const isToday = formatDate(new Date()) === dateStr;

  const handleEdit = (task: Task) => {
    setEditTask(task);
    setModalOpen(true);
  };

  const handleAdd = () => {
    setEditTask(null);
    setModalOpen(true);
  };

  const isEmpty = !isLoading && tasks.length === 0;

  return (
    <div className="min-h-full px-4 lg:px-6 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-foreground">Schedule</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage your daily tasks</p>
        </div>
        <Button
          onClick={handleAdd}
          className="bg-gold text-navy font-semibold hover:bg-gold/90 gap-2"
        >
          <Plus size={16} />
          Add Task
        </Button>
      </div>

      {/* Date Navigator */}
      <div className="glass-card rounded-2xl p-4 mb-6 flex items-center justify-between">
        <button
          onClick={() => navigateDate(-1)}
          className="p-2 rounded-xl hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all"
        >
          <ChevronLeft size={18} />
        </button>
        <div className="text-center">
          <p className="font-bold text-foreground">
            {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          {isToday && (
            <span className="text-xs text-gold font-medium">Today</span>
          )}
        </div>
        <button
          onClick={() => navigateDate(1)}
          className="p-2 rounded-xl hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Task Sections */}
      {isEmpty ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <Clock size={40} className="text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No tasks for this day</p>
          <p className="text-sm text-muted-foreground/60 mt-1">Click "Add Task" to get started</p>
          <Button onClick={handleAdd} className="mt-4 bg-gold text-navy hover:bg-gold/90 text-sm">
            <Plus size={14} className="mr-1.5" />
            Add First Task
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          <TaskSection title="All Day" icon={<Clock size={14} />} tasks={allDay} onEdit={handleEdit} isLoading={isLoading} />
          <TaskSection title="Morning" icon={<Sun size={14} />} tasks={morning} onEdit={handleEdit} isLoading={isLoading} />
          <TaskSection title="Afternoon" icon={<Sunset size={14} />} tasks={afternoon} onEdit={handleEdit} isLoading={isLoading} />
          <TaskSection title="Evening" icon={<Moon size={14} />} tasks={evening} onEdit={handleEdit} isLoading={isLoading} />
        </div>
      )}

      <TaskModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditTask(null); }}
        editTask={editTask}
        defaultDate={dateStr}
      />
    </div>
  );
}
