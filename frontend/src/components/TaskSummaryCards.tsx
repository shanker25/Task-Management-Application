import type { TaskStatus, TaskSummary } from '../types';

interface TaskSummaryCardsProps {
  summary: TaskSummary;
  activeStatus: 'all' | TaskStatus;
  onSelectStatus: (status: 'all' | TaskStatus) => void;
}

export function TaskSummaryCards({
  summary,
  activeStatus,
  onSelectStatus,
}: TaskSummaryCardsProps) {
  const cards: Array<{ key: 'all' | TaskStatus; label: string; count: number; tone: string }> = [
    { key: 'all', label: 'All Tasks', count: summary.total, tone: 'neutral' },
    { key: 'todo', label: 'To Do', count: summary.todo, tone: 'todo' },
    { key: 'in_progress', label: 'In Progress', count: summary.in_progress, tone: 'progress' },
    { key: 'done', label: 'Done', count: summary.done, tone: 'done' },
  ];

  return (
    <section className="summary-grid" aria-label="Task summary">
      {cards.map((card) => {
        const isActive = activeStatus === card.key;
        return (
          <button
            key={card.key}
            type="button"
            className={`summary-card tone-${card.tone} ${isActive ? 'is-active' : ''}`}
            onClick={() => onSelectStatus(card.key)}
            aria-pressed={isActive}
          >
            <span className="summary-label">{card.label}</span>
            <span className="summary-value">{card.count}</span>
          </button>
        );
      })}
    </section>
  );
}
