import type {
  CreateTaskInput,
  Task,
  TaskFilters,
  TaskSummary,
  UpdateTaskInput,
  User,
  ValidationIssue,
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export class ApiClientError extends Error {
  status: number;
  errors?: ValidationIssue[];

  constructor(message: string, status: number, errors?: ValidationIssue[]) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.errors = errors;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    // Always include httpOnly authentication cookies with API requests
    credentials: 'include',
  });

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new ApiClientError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status,
      payload?.errors
    );
  }

  return payload as T;
}

export const authApi = {
  register(data: { name: string; email: string; password: string }) {
    return request<{ user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  login(data: { email: string; password: string }) {
    return request<{ user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  logout() {
    return request<{ message: string }>('/auth/logout', {
      method: 'POST',
    });
  },

  me() {
    return request<{ user: User }>('/auth/me');
  },
};

export const tasksApi = {
  list(filters: TaskFilters) {
    const params = new URLSearchParams();
    params.set('status', filters.status);
    params.set('priority', filters.priority);
    if (filters.search.trim()) {
      params.set('search', filters.search.trim());
    }
    params.set('sortBy', filters.sortBy);
    params.set('order', filters.order);

    return request<{ tasks: Task[]; summary: TaskSummary }>(`/tasks?${params.toString()}`);
  },

  create(data: CreateTaskInput) {
    return request<{ task: Task }>('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update(taskId: number, data: UpdateTaskInput) {
    return request<{ task: Task }>(`/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  remove(taskId: number) {
    return request<{ message: string }>(`/tasks/${taskId}`, {
      method: 'DELETE',
    });
  },
};
