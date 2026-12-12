# TaskFlow — Full-Stack Task Management App

TaskFlow is a full-stack task management web application built as a software engineering portfolio project. It demonstrates clean REST API architecture, `bcrypt` password hashing, `httpOnly` cookie-based JWT authentication, strict per-user task authorization, Zod input validation, and a responsive React + TypeScript interface.

## Features

- **User Authentication**: Account registration, login, logout, and persistent session hydration via `/api/auth/me`.
- **Secure Session Storage**: JWTs are stored exclusively in `httpOnly` cookies (`SameSite=Lax`), avoiding `localStorage` exposure.
- **Task CRUD**: Create, view, edit, and delete tasks with title, description, status (`todo`, `in_progress`, `done`), priority (`low`, `medium`, `high`), and due date.
- **Per-User Authorization**: Every task query, update, and deletion is scoped to `req.user.id` derived from the verified JWT cookie—users cannot view or modify each other's tasks.
- **Filtering & Sorting**: Search by keyword, filter by status or priority, click summary cards to filter by status, and sort by newest, oldest, due date, priority, or last updated.
- **Responsive UI**: Designed for desktop and mobile viewports with accessible keyboard/modal interactions and inline delete confirmation.

## Screenshots

### Sign In
![TaskFlow Sign In Page](docs/screenshots/login.png)

### Tasks Dashboard
![TaskFlow Tasks Dashboard](docs/screenshots/tasks-dashboard.png)

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, React Router
- **Backend**: Node.js, Express
- **Database**: SQLite (`better-sqlite3`) with foreign key constraints and WAL mode
- **Validation & Security**: Zod, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `helmet`, `cors`

## Project Structure

```text
.
├── .env.example
├── .gitignore
├── README.md
├── docs/
│   └── screenshots/
│       ├── login.png
│       └── tasks-dashboard.png
├── backend/
│   ├── package.json
│   └── src/
│       ├── app.js                 # Express app setup, middleware, routes
│       ├── server.js              # Server startup and graceful shutdown
│       ├── config/
│       │   └── env.js             # Environment loading and validation
│       ├── controllers/
│       │   ├── authController.js  # Register, login, logout, current user
│       │   └── taskController.js  # Task CRUD handlers scoped to req.user.id
│       ├── db/
│       │   ├── connection.js      # SQLite connection & schema initialization
│       │   ├── schema.sql         # Relational DDL for users and tasks
│       │   └── seed.js            # Demo user and task seed script
│       ├── middleware/
│       │   ├── authMiddleware.js  # JWT verification from httpOnly cookie
│       │   └── errorMiddleware.js # 404 & centralized error handling
│       ├── models/
│       │   ├── taskModel.js       # Parameterized SQLite queries for tasks
│       │   └── userModel.js       # Parameterized SQLite queries for users
│       ├── routes/
│       │   ├── authRoutes.js
│       │   └── taskRoutes.js
│       ├── utils/
│       │   ├── jwt.js             # Token signing, verification, cookie options
│       │   └── validation.js      # Zod error formatting & ID parsing
│       └── validators/
│           ├── authValidators.js  # Register & login Zod schemas
│           └── taskValidators.js  # Create, update, & query Zod schemas
└── frontend/
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts             # Proxies /api requests to Express backend
    └── src/
        ├── App.tsx
        ├── main.tsx
        ├── vite-env.d.ts
        ├── api/client.ts          # Typed fetch client (credentials: 'include')
        ├── context/AuthContext.tsx
        ├── components/
        │   ├── Icons.tsx
        │   ├── Navbar.tsx
        │   ├── ProtectedRoute.tsx
        │   ├── PublicOnlyRoute.tsx
        │   ├── TaskCard.tsx
        │   ├── TaskFiltersBar.tsx
        │   ├── TaskFormModal.tsx
        │   └── TaskSummaryCards.tsx
        ├── pages/
        │   ├── LoginPage.tsx
        │   ├── RegisterPage.tsx
        │   └── TasksPage.tsx
        ├── styles/global.css
        └── types/index.ts
```

## Database Schema

Defined in [`backend/src/db/schema.sql`](backend/src/db/schema.sql):

- **`users`**: `id`, `name`, `email` (unique), `password_hash`, `created_at`
- **`tasks`**: `id`, `user_id` (FK -> `users.id` with `ON DELETE CASCADE`), `title`, `description`, `status` (`todo | in_progress | done`), `priority` (`low | medium | high`), `due_date`, `created_at`, `updated_at`
- Indexes on `tasks(user_id)` and `tasks(user_id, status)` keep per-user queries fast.

## Local Setup

### Prerequisites

- Node.js 18+ (Node 20 LTS recommended) and npm

### 1. Configure Environment Variables

Copy `.env.example` to `.env` at the repository root (or inside `backend/`) and set a strong `JWT_SECRET`:

```bash
cp .env.example .env
```

Required variables in `.env`:

- `PORT` (default: `4000`)
- `NODE_ENV` (default: `development`)
- `JWT_SECRET` (required — server refuses to start without it)
- `JWT_EXPIRES_IN` (default: `7d`)
- `COOKIE_NAME` (default: `taskflow_token`)
- `CLIENT_ORIGIN` (default: `http://localhost:5173`)
- `DB_PATH` (default: `./data/tasks.db`, resolved relative to `backend/`)

### 2. Install Dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 3. Seed Demo Data (Optional)

Run the seed script from `backend/` to initialize the SQLite database and populate two demo accounts with sample tasks:

```bash
cd backend
npm run seed
```

Seeded demo accounts:

| Name        | Email              | Password       | Tasks |
| ----------- | ------------------ | -------------- | ----- |
| Alex Rivera | `alex@example.com` | `Password123!` | 4     |
| Maya Chen   | `maya@example.com` | `Password123!` | 3     |

You can sign in as Alex and then Maya to verify that each user only sees and manages their own tasks.

### 4. Run the Application Locally

Start the Express API server in one terminal:

```bash
cd backend
npm run dev
```

Start the Vite React development server in a second terminal:

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://localhost:4000`, allowing `httpOnly` cookies to work seamlessly on the same origin during local development.

## API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint             | Auth Required | Description                              |
| ------ | -------------------- | ------------- | ---------------------------------------- |
| `POST` | `/api/auth/register` | No            | Register account and set httpOnly cookie |
| `POST` | `/api/auth/login`    | No            | Verify credentials and set cookie        |
| `POST` | `/api/auth/logout`   | No            | Clear authentication cookie              |
| `GET`  | `/api/auth/me`       | Yes           | Return authenticated user profile        |

### Tasks (`/api/tasks`)

All `/api/tasks` routes require a valid `httpOnly` JWT cookie and scope queries to `req.user.id`.

| Method   | Endpoint         | Description                                              |
| -------- | ---------------- | -------------------------------------------------------- |
| `GET`    | `/api/tasks`     | List user's tasks (supports `status`, `priority`, `search`, `sortBy`, `order`) + status summary |
| `POST`   | `/api/tasks`     | Create a new task for the signed-in user                 |
| `GET`    | `/api/tasks/:id` | Get a single task owned by the signed-in user            |
| `PATCH`  | `/api/tasks/:id` | Partially update a task owned by the signed-in user      |
| `DELETE` | `/api/tasks/:id` | Delete a task owned by the signed-in user                |

## Security Notes

- **httpOnly Cookies vs `localStorage`**: Storing the JWT in an `httpOnly` cookie prevents client-side JavaScript (and potential XSS payloads) from reading the token.
- **Password Hashing**: Passwords are hashed using `bcrypt` (`bcryptjs`, 12 salt rounds). Login compares against a dummy hash when an email is not found to avoid timing leaks, and returns a generic `401 Invalid email or password` message.
- **Per-User Authorization**: Every SQL `SELECT`, `UPDATE`, and `DELETE` on `tasks` filters with `WHERE ... AND user_id = ?` using `req.user.id` from the verified token—never trusting a user ID from the request body. Single-resource lookups return `404 Not Found` for both nonexistent tasks and tasks owned by other users so task IDs cannot be enumerated.
- **Input Validation**: All request bodies and query parameters are validated with Zod before reaching controllers/models, and all SQL queries use parameterized statements via `better-sqlite3`.
- **Safe Projections**: User queries exclude `password_hash` from public API responses.

## Future Scope

- Automated backend integration tests (Supertest + Node test runner / Vitest) and React component tests
- Rate limiting on `/api/auth/login` and `/api/auth/register`
- Refresh token rotation or short-lived session revocation list
- Task pagination for larger backlogs and optional task categories/tags
- PostgreSQL adapter option for multi-instance environments
