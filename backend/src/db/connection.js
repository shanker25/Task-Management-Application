import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';
import { env } from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const schemaPath = path.join(__dirname, 'schema.sql');

let dbInstance = null;

/**
 * Returns the singleton SQLite database connection, creating the data
 * directory and applying connection pragmas on first access.
 */
export function getDb() {
  if (!dbInstance) {
    const dbDir = path.dirname(env.dbPath);
    fs.mkdirSync(dbDir, { recursive: true });

    dbInstance = new Database(env.dbPath);
    dbInstance.pragma('journal_mode = WAL');
    dbInstance.pragma('foreign_keys = ON');
  }

  return dbInstance;
}

/**
 * Ensures tables and indexes from schema.sql exist.
 */
export function initializeDatabase() {
  const db = getDb();
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);
  return db;
}

/**
 * Closes the active database connection if open.
 */
export function closeDatabase() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
