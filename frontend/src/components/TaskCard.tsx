import { useState } from 'react';
import type { Task, TaskPriority, TaskStatus } from '../types';
import { CalendarIcon, EditIcon, TrashIcon } from './Icons';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onStatusChange: (taskId: number, status: TaskStatus) => Promise<void>;
  onDelete: (taskId: number) => Promise<void>;
}

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDueDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function TaskCard({ task, onEdit, onStatusChange, onDelete }: TaskCardProps) {
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isOverdue =
    Boolean(task.due_date) &&
    task.status !== 'done' &&
    (task.due_date as string) < getTodayIsoDate();

  async function handleStatusChange(nextStatus: TaskStatus) {
    if (nextStatus === task.status) return;
    setIsUpdatingStatus(true);
    try {
      await onStatusChange(task.id, nextStatus);
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await onDelete(task.id);
    } finally {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <article className={`task-card ${task.status === 'done' ? 'is-done' : ''}`}>
      <div className="task-card-main">
        <div className="task-card-top">
          <h3 className="task-title">{task.title}</h3>
          <div className="task-badges">
            <span className={`badge badge-priority-${task.priority}`}>
              {PRIORITY_LABELS[task.priority]}
            </span>
          </div>
        </div>

        {task.description && <p className="task-description">{task.description}</p>}

        <div className="task-meta">
          {task.due_date && (
            <span className={`task-due ${isOverdue ? 'is-overdue' : ''}`}>
              <CalendarIcon className="icon-xs" />
              <span>
                {isOverdue ? 'Overdue: ' : 'Due '}
                {formatDueDate(task.due_date)}
              </span>
            </span>
          )}
        </div>
      </div>

      <div className="task-card-actions">
        <select
          aria-label={`Status for ${task.title}`}
          className={`status-select status-${task.status}`}
          value={task.status}
          disabled={isUpdatingStatus || isDeleting}
          onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
        >
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        {confirmDelete ? (
          <div className="delete-confirm">
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Confirm'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setConfirmDelete(false)}
              disabled={isDeleting}
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="action-buttons">
            <button
              type="button"
              className="icon-btn"
              onClick={() => onEdit(task)}
              aria-label={`Edit ${task.title}`}
              title="Edit task"
            >
              <EditIcon className="icon-xs" />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn-danger"
              onClick={() => setConfirmDelete(true)}
              aria-label={`Delete ${task.title}`}
              title="Delete task"
            >
              <TrashIcon className="icon-xs" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
