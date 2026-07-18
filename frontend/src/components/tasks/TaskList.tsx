import type { Task } from '../../types/task';
import { TaskItem } from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  deletingId?: string;
}

export function TaskList({ tasks, onEdit, onDelete, deletingId }: TaskListProps) {
  if (tasks.length === 0) {
    return <p className="text-sm text-slate-500">No tasks yet. Create your first one above.</p>;
  }

  return (
    <ul className="space-y-3">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onEdit={() => onEdit(task)}
          onDelete={() => onDelete(task.id)}
          isDeleting={deletingId === task.id}
        />
      ))}
    </ul>
  );
}
