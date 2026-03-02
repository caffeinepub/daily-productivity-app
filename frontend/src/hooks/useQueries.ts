import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Task, Activity } from '../backend';

export function useGetTasks(date: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Task[]>({
    queryKey: ['tasks', date],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTasks(date);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetStreakData() {
  const { actor, isFetching } = useActor();
  return useQuery<Activity>({
    queryKey: ['streakData'],
    queryFn: async () => {
      if (!actor) return { streak: 0n, date: '', longestStreak: 0n, totalDaysActive: 0n, lastActiveDate: undefined };
      return actor.getStreakData();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetDailyQuote() {
  const { actor, isFetching } = useActor();
  return useQuery<string>({
    queryKey: ['dailyQuote'],
    queryFn: async () => {
      if (!actor) return '';
      return actor.getDailyQuote();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateTask() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      title: string;
      description: string;
      scheduledTime: string;
      reminderEnabled: boolean;
      date: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.createTask(params.title, params.description, params.scheduledTime, params.reminderEnabled, params.date);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', variables.date] });
    },
  });
}

export function useUpdateTask() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      taskId: bigint;
      title: string;
      description: string;
      scheduledTime: string;
      reminderEnabled: boolean;
      date: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.updateTask(params.taskId, params.title, params.description, params.scheduledTime, params.reminderEnabled);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', variables.date] });
    },
  });
}

export function useDeleteTask() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { taskId: bigint; date: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.deleteTask(params.taskId);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', variables.date] });
    },
  });
}

export function useMarkTaskComplete() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { taskId: bigint; date: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      await actor.markTaskComplete(params.taskId);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', variables.date] });
      queryClient.invalidateQueries({ queryKey: ['streakData'] });
    },
  });
}
