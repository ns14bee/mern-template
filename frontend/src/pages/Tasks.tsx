import { useState } from 'react';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { TaskForm } from '../components/tasks/TaskForm';
import { TaskList } from '../components/tasks/TaskList';
import { useCreateTask } from '../hooks/useCreateTask';
import { useDeleteTask } from '../hooks/useDeleteTask';
import { useTasks } from '../hooks/useTasks';
import { useUpdateTask } from '../hooks/useUpdateTask';
import type { Task } from '../types/task';
import type { TaskFormValues } from '../validations/task.schema';

export function Tasks() {
  const { data: tasks, isLoading, isError } = useTasks();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  async function handleCreate(values: TaskFormValues) {
    await createTask.mutateAsync(values);
  }

  async function handleUpdate(values: TaskFormValues) {
    if (!editingTask) return;
    await updateTask.mutateAsync({ id: editingTask.id, values });
    setEditingTask(null);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-semibold text-slate-900">
          {editingTask ? 'Edit task' : 'New task'}
        </h1>
        <div className="mt-4">
          <TaskForm
            key={editingTask?.id ?? 'create'}
            defaultValues={
              editingTask
                ? {
                    title: editingTask.title,
                    description: editingTask.description,
                    status: editingTask.status,
                    priority: editingTask.priority,
                  }
                : undefined
            }
            onSubmit={editingTask ? handleUpdate : handleCreate}
            submitLabel={editingTask ? 'Update task' : 'Create task'}
            onCancel={editingTask ? () => setEditingTask(null) : undefined}
          />
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-slate-900">Your tasks</h2>
        <div className="mt-3">
          {isLoading && <LoadingSpinner label="Loading tasks…" />}
          {isError && <ErrorMessage message="Could not load tasks." />}
          {tasks && (
            <TaskList
              tasks={tasks}
              onEdit={setEditingTask}
              onDelete={(id) => deleteTask.mutate(id)}
              deletingId={deleteTask.isPending ? deleteTask.variables : undefined}
            />
          )}
        </div>
      </div>
    </div>
  );
}
