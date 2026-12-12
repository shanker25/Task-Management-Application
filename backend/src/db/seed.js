import bcrypt from 'bcryptjs';
import { closeDatabase, initializeDatabase } from './connection.js';

const DEMO_USERS = [
  {
    name: 'Alex Rivera',
    email: 'alex@example.com',
    password: 'Password123!',
    tasks: [
      {
        title: 'Finalize API endpoint documentation',
        description:
          'Document request payloads, HTTP status codes, and cookie auth flow in README.',
        status: 'in_progress',
        priority: 'high',
        dueDateOffsetDays: 1,
      },
      {
        title: 'Add Zod validation tests for task filters',
        description:
          'Verify invalid status and priority query parameters return 400 validation errors.',
        status: 'todo',
        priority: 'medium',
        dueDateOffsetDays: 3,
      },
      {
        title: 'Configure httpOnly cookie authentication',
        description:
          'Store signed JWT tokens in an httpOnly cookie instead of browser localStorage.',
        status: 'done',
        priority: 'high',
        dueDateOffsetDays: -2,
      },
      {
        title: 'Review mobile responsive breakpoints',
        description:
          'Test filter controls and task cards at 375px and 768px viewport widths.',
        status: 'todo',
        priority: 'low',
        dueDateOffsetDays: 5,
      },
    ],
  },
  {
    name: 'Maya Chen',
    email: 'maya@example.com',
    password: 'Password123!',
    tasks: [
      {
        title: 'Prepare sprint demo outline',
        description:
          'Summarize completed user isolation checks and UI improvements for Friday review.',
        status: 'in_progress',
        priority: 'high',
        dueDateOffsetDays: 2,
      },
      {
        title: 'Audit SQLite foreign key constraints',
        description:
          'Confirm PRAGMA foreign_keys = ON cascades task deletion when a user is removed.',
        status: 'done',
        priority: 'medium',
        dueDateOffsetDays: -1,
      },
      {
        title: 'Clean up backlog labels',
        description:
          'Archive stale planning notes and prioritize Q1 onboarding tasks.',
        status: 'todo',
        priority: 'low',
        dueDateOffsetDays: 7,
      },
    ],
  },
];

function formatDateOffset(daysFromToday) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromToday);
  return date.toISOString().slice(0, 10);
}

async function seed() {
  const db = initializeDatabase();

  // Pre-hash demo passwords outside the synchronous SQLite transaction
  const preparedUsers = await Promise.all(
    DEMO_USERS.map(async (user) => ({
      ...user,
      passwordHash: await bcrypt.hash(user.password, 12),
    }))
  );

  const deleteDemoUserStmt = db.prepare('DELETE FROM users WHERE email = ?');
  const insertUserStmt = db.prepare(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)'
  );
  const insertTaskStmt = db.prepare(`
    INSERT INTO tasks (user_id, title, description, status, priority, due_date)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const runSeedTransaction = db.transaction((users) => {
    let totalTasks = 0;

    for (const user of users) {
      // Re-seeding removes previous demo records (cascading tasks) for idempotency
      deleteDemoUserStmt.run(user.email);

      const userResult = insertUserStmt.run(user.name, user.email, user.passwordHash);
      const userId = userResult.lastInsertRowid;

      for (const task of user.tasks) {
        insertTaskStmt.run(
          userId,
          task.title,
          task.description,
          task.status,
          task.priority,
          formatDateOffset(task.dueDateOffsetDays)
        );
        totalTasks += 1;
      }
    }

    return totalTasks;
  });

  const seededTasks = runSeedTransaction(preparedUsers);

  console.log(`Seeded ${preparedUsers.length} demo users and ${seededTasks} tasks:`);
  for (const user of DEMO_USERS) {
    console.log(`  - ${user.name} <${user.email}> / ${user.password} (${user.tasks.length} tasks)`);
  }
}

try {
  await seed();
} catch (error) {
  console.error('Failed to seed database:', error);
  process.exitCode = 1;
} finally {
  closeDatabase();
}
