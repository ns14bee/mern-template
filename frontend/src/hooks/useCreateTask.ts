import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/axios';
import type { Task } from '../types/task';
import type { TaskFormValues } from '../validations/task.schema';

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: TaskFormValues) => {
      const { data } = await api.post<{ task: Task }>('/tasks', values);
      return data.task;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}
