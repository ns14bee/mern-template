import { useQuery } from '@tanstack/react-query';
import { api } from '../api/axios';
import type { Task } from '../types/task';

export function useTasks() {
  return useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      const { data } = await api.get<{ tasks: Task[] }>('/tasks');
      return data.tasks;
    },
  });
}
