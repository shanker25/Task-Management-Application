export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskSortBy = 'created_at' | 'updated_at' | 'due_date' | 'priority';
export type SortOrder = 'asc' | 'desc';

export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface Task {
  id: number;
  user_id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskSummary {
  total: number;
  todo: number;
  in_progress: number;
  done: number;
}

export interface TaskFilters {
  status: 'all' | TaskStatus;
  priority: 'all' | TaskPriority;
  search: string;
  sortBy: TaskSortBy;
  order: SortOrder;
}

export interface CreateTaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

export interface ValidationIssue {
  field: string;
  message: string;
}
