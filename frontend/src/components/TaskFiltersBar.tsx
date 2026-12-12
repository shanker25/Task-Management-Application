import type { SortOrder, TaskFilters, TaskPriority, TaskSortBy, TaskStatus } from '../types';
import { PlusIcon, SearchIcon } from './Icons';

interface TaskFiltersBarProps {
  filters: TaskFilters;
  onChange: (next: Partial<TaskFilters>) => void;
  onReset: () => void;
  onCreateClick: () => void;
}

export function TaskFiltersBar({
  filters,
  onChange,
  onReset,
  onCreateClick,
}: TaskFiltersBarProps) {
  const hasActiveFilters =
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.search.trim() !== '' ||
    filters.sortBy !== 'created_at' ||
    filters.order !== 'desc';

  return (
    <section className="filters-bar" aria-label="Filter and sort tasks">
      <div className="filters-row">
        <div className="search-input-wrap">
          <SearchIcon className="search-icon" />
          <input
            type="search"
            aria-label="Search tasks"
            placeholder="Search title or description..."
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
          />
        </div>

        <div className="filter-selects">
          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) => onChange({ status: e.target.value as 'all' | TaskStatus })}
          >
            <option value="all">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(e) => onChange({ priority: e.target.value as 'all' | TaskPriority })}
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <select
            aria-label="Sort by"
            value={`${filters.sortBy}:${filters.order}`}
            onChange={(e) => {
              const [sortBy, order] = e.target.value.split(':') as [TaskSortBy, SortOrder];
              onChange({ sortBy, order });
            }}
          >
            <option value="created_at:desc">Newest first</option>
            <option value="created_at:asc">Oldest first</option>
            <option value="due_date:asc">Due date (earliest)</option>
            <option value="priority:desc">Priority (high to low)</option>
            <option value="updated_at:desc">Recently updated</option>
          </select>

          {hasActiveFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>
              Clear
            </button>
          )}
        </div>

        <button type="button" className="btn btn-primary new-task-btn" onClick={onCreateClick}>
          <PlusIcon className="icon-xs" />
          <span>New Task</span>
        </button>
      </div>
    </section>
  );
}
