import { useCallback, useEffect, useState } from 'react';
import { ApiClientError, tasksApi } from '../api/client';
import { Navbar } from '../components/Navbar';
import { TaskCard } from '../components/TaskCard';
import { TaskFiltersBar } from '../components/TaskFiltersBar';
import { TaskFormModal } from '../components/TaskFormModal';
import { TaskSummaryCards } from '../components/TaskSummaryCards';
import { useAuth } from '../context/AuthContext';
import type { CreateTaskInput, Task, TaskFilters, TaskStatus, TaskSummary } from '../types';

const DEFAULT_FILTERS: TaskFilters = {
  status: 'all',
  priority: 'all',
  search: '',
  sortBy: 'created_at',
  order: 'desc',
};

const EMPTY_SUMMARY: TaskSummary = {
  total: 0,
  todo: 0,
  in_progress: 0,
  done: 0,
};

export function TasksPage() {
  const { user } = useAuth();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [summary, setSummary] = useState<TaskSummary>(EMPTY_SUMMARY);
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [filters.search]);

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await tasksApi.list({
        ...filters,
        search: debouncedSearch,
      });
      setTasks(response.tasks);
      setSummary(response.summary);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to load tasks. Please refresh the page.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [filters.status, filters.priority, filters.sortBy, filters.order, debouncedSearch]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  function handleFiltersChange(next: Partial<TaskFilters>) {
    setFilters((prev) => ({ ...prev, ...next }));
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch('');
  }

  function openCreateModal() {
    setEditingTask(null);
    setIsModalOpen(true);
  }

  function openEditModal(task: Task) {
    setEditingTask(task);
    setIsModalOpen(true);
  }

  async function handleSaveTask(values: CreateTaskInput) {
    if (editingTask) {
      await tasksApi.update(editingTask.id, values);
    } else {
      await tasksApi.create(values);
    }
    await fetchTasks();
  }

  async function handleStatusChange(taskId: number, status: TaskStatus) {
    setErrorMessage(null);
    try {
      await tasksApi.update(taskId, { status });
      await fetchTasks();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to update task status.');
      }
    }
  }

  async function handleDeleteTask(taskId: number) {
    setErrorMessage(null);
    try {
      await tasksApi.remove(taskId);
      await fetchTasks();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to delete task.');
      }
    }
  }

  const hasActiveFilters =
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.search.trim() !== '';

  return (
    <div className="app-shell">
      <Navbar />

      <main className="container main-content">
        <div className="page-heading">
          <div>
            <h1>My Tasks</h1>
            <p className="muted-text">
              Signed in as {user?.name}. All tasks are private to your account.
            </p>
          </div>
        </div>

        <TaskSummaryCards
          summary={summary}
          activeStatus={filters.status}
          onSelectStatus={(status) => handleFiltersChange({ status })}
        />

        <TaskFiltersBar
          filters={filters}
          onChange={handleFiltersChange}
          onReset={handleResetFilters}
          onCreateClick={openCreateModal}
        />

        {errorMessage && (
          <div className="alert alert-error" role="alert">
            {errorMessage}
          </div>
        )}

        {isLoading ? (
          <div className="loading-state">
            <div className="spinner" aria-label="Loading tasks" />
            <p className="muted-text">Loading tasks...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <h2>{hasActiveFilters ? 'No matching tasks' : 'No tasks yet'}</h2>
            <p className="muted-text">
              {hasActiveFilters
                ? 'Try adjusting your search or filter criteria.'
                : 'Create your first task to start tracking your work.'}
            </p>
            {hasActiveFilters ? (
              <button type="button" className="btn btn-ghost" onClick={handleResetFilters}>
                Clear filters
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={openCreateModal}>
                Create first task
              </button>
            )}
          </div>
        ) : (
          <section className="task-list" aria-label="Task list">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={openEditModal}
                onStatusChange={handleStatusChange}
                onDelete={handleDeleteTask}
              />
            ))}
          </section>
        )}
      </main>

      <TaskFormModal
        isOpen={isModalOpen}
        editingTask={editingTask}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveTask}
      />
    </div>
  );
}
