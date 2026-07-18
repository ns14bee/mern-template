import { z } from 'zod';

export const taskStatuses = ['todo', 'in-progress', 'done'] as const;
export const taskPriorities = ['low', 'medium', 'high'] as const;

export const taskFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  description: z.string().trim().max(2000).optional(),
  status: z.enum(taskStatuses),
  priority: z.enum(taskPriorities),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;
