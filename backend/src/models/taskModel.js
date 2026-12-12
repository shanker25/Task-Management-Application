import { getDb } from '../db/connection.js';

const TASK_COLUMNS =
  'id, user_id, title, description, status, priority, due_date, created_at, updated_at';

const UPDATABLE_FIELDS = ['title', 'description', 'status', 'priority', 'due_date'];

function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

function buildOrderByClause(sortBy, order) {
  const direction = order === 'asc' ? 'ASC' : 'DESC';

  if (sortBy === 'priority') {
    return `CASE priority WHEN 'high' THEN 3 WHEN 'medium' THEN 2 ELSE 1 END ${direction}, created_at DESC`;
  }

  if (sortBy === 'due_date') {
    return `CASE WHEN due_date IS NULL THEN 1 ELSE 0 END ASC, due_date ${direction}, created_at DESC`;
  }

  if (sortBy === 'updated_at') {
    return `updated_at ${direction}, id ${direction}`;
  }

  return `created_at ${direction}, id ${direction}`;
}

/**
 * Lists tasks belonging strictly to userId with optional filters and sorting.
 */
export function findAllByUser(userId, filters) {
  const db = getDb();
  const conditions = ['user_id = ?'];
  const params = [userId];

  if (filters.status && filters.status !== 'all') {
    conditions.push('status = ?');
    params.push(filters.status);
  }

  if (filters.priority && filters.priority !== 'all') {
    conditions.push('priority = ?');
    params.push(filters.priority);
  }

  if (filters.search) {
    const escaped = `%${escapeLikePattern(filters.search)}%`;
    conditions.push("(LOWER(title) LIKE LOWER(?) ESCAPE '\\' OR LOWER(description) LIKE LOWER(?) ESCAPE '\\')");
    params.push(escaped, escaped);
  }

  const orderBy = buildOrderByClause(filters.sortBy, filters.order);
  const sql = `
    SELECT ${TASK_COLUMNS}
    FROM tasks
    WHERE ${conditions.join(' AND ')}
    ORDER BY ${orderBy}
  `;

  return db.prepare(sql).all(...params);
}

/**
 * Computes per-status task counts for the authenticated user.
 */
export function getSummaryByUser(userId) {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT
        COUNT(*) AS total,
        COALESCE(SUM(CASE WHEN status = 'todo' THEN 1 ELSE 0 END), 0) AS todo,
        COALESCE(SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END), 0) AS in_progress,
        COALESCE(SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END), 0) AS done
      FROM tasks
      WHERE user_id = ?
    `
    )
    .get(userId);

  return {
    total: row?.total ?? 0,
    todo: row?.todo ?? 0,
    in_progress: row?.in_progress ?? 0,
    done: row?.done ?? 0,
  };
}

/**
 * Fetches a single task only if it belongs to userId.
 */
export function findByIdAndUser(taskId, userId) {
  const db = getDb();
  return (
    db
      .prepare(`SELECT ${TASK_COLUMNS} FROM tasks WHERE id = ? AND user_id = ?`)
      .get(taskId, userId) || null
  );
}

/**
 * Creates a task owned by userId.
 */
export function createTask(userId, data) {
  const db = getDb();
  const result = db
    .prepare(
      `
      INSERT INTO tasks (user_id, title, description, status, priority, due_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `
    )
    .run(
      userId,
      data.title,
      data.description,
      data.status,
      data.priority,
      data.due_date ?? null
    );

  return findByIdAndUser(Number(result.lastInsertRowid), userId);
}

/**
 * Updates allowed fields on a task only if it belongs to userId.
 */
export function updateTask(taskId, userId, updates) {
  const db = getDb();
  const setClauses = [];
  const params = [];

  for (const field of UPDATABLE_FIELDS) {
    if (updates[field] !== undefined) {
      setClauses.push(`${field} = ?`);
      params.push(updates[field]);
    }
  }

  if (setClauses.length === 0) {
    return findByIdAndUser(taskId, userId);
  }

  setClauses.push("updated_at = datetime('now')");
  params.push(taskId, userId);

  const result = db
    .prepare(
      `
      UPDATE tasks
      SET ${setClauses.join(', ')}
      WHERE id = ? AND user_id = ?
    `
    )
    .run(...params);

  if (result.changes === 0) {
    return null;
  }

  return findByIdAndUser(taskId, userId);
}

/**
 * Deletes a task only if it belongs to userId.
 */
export function deleteTask(taskId, userId) {
  const db = getDb();
  const result = db
    .prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
    .run(taskId, userId);

  return result.changes > 0;
}
