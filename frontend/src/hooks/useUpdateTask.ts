import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/axios';
import type { Task } from '../types/task';
import type { TaskFormValues } from '../validations/task.schema';

interface UpdateTaskArgs {
  id: string;
  values: Partial<TaskFormValues>;
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, values }: UpdateTaskArgs) => {
      const { data } = await api.patch<{ task: Task }>(`/tasks/${id}`, values);
      return data.task;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}
