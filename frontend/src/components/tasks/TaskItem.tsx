import type { Task } from '../../types/task';

interface TaskItemProps {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  isDeleting?: boolean;
}

const STATUS_STYLES: Record<Task['status'], string> = {
  todo: 'bg-slate-100 text-slate-700',
  'in-progress': 'bg-amber-100 text-amber-700',
  done: 'bg-green-100 text-green-700',
};

const PRIORITY_STYLES: Record<Task['priority'], string> = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-red-100 text-red-700',
};

export function TaskItem({ task, onEdit, onDelete, isDeleting }: TaskItemProps) {
  return (
    <li className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4">
      <div>
        <h3 className="font-medium text-slate-900">{task.title}</h3>
        {task.description && <p className="mt-1 text-sm text-slate-500">{task.description}</p>}
        <div className="mt-2 flex gap-2 text-xs">
          <span className={`rounded-full px-2 py-0.5 ${STATUS_STYLES[task.status]}`}>
            {task.status}
          </span>
          <span className={`rounded-full px-2 py-0.5 ${PRIORITY_STYLES[task.priority]}`}>
            {task.priority}
          </span>
        </div>
      </div>
      <div className="flex shrink-0 gap-2 text-sm">
        <button type="button" onClick={onEdit} className="text-slate-600 hover:text-slate-900">
          Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          className="text-red-600 hover:text-red-800 disabled:opacity-50"
        >
          Delete
        </button>
      </div>
    </li>
  );
}
