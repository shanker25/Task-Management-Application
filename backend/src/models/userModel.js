import { getDb } from '../db/connection.js';

const PUBLIC_USER_COLUMNS = 'id, name, email, created_at';

/**
 * Fetches a full user row (including password_hash) for authentication checks.
 */
export function findByEmail(email) {
  const db = getDb();
  return (
    db
      .prepare('SELECT id, name, email, password_hash, created_at FROM users WHERE email = ?')
      .get(email) || null
  );
}

/**
 * Fetches a safe public user record without password_hash.
 */
export function findById(id) {
  const db = getDb();
  return (
    db.prepare(`SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = ?`).get(id) || null
  );
}

/**
 * Inserts a new user and returns the safe public user record.
 */
export function createUser({ name, email, passwordHash }) {
  const db = getDb();
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
    .run(name, email, passwordHash);

  return findById(Number(result.lastInsertRowid));
}
