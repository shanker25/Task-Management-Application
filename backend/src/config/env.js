import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '../..');
const repoRoot = path.resolve(backendRoot, '..');

// Support .env either inside backend/ or at the repository root
const backendEnvPath = path.join(backendRoot, '.env');
const rootEnvPath = path.join(repoRoot, '.env');

if (fs.existsSync(backendEnvPath)) {
  dotenv.config({ path: backendEnvPath });
} else if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
} else {
  dotenv.config();
}

const jwtSecret = process.env.JWT_SECRET?.trim();
if (!jwtSecret) {
  throw new Error(
    'Missing JWT_SECRET environment variable. Copy .env.example to .env and set a strong JWT_SECRET.'
  );
}

const rawDbPath = process.env.DB_PATH?.trim() || './data/tasks.db';
const dbPath = path.isAbsolute(rawDbPath)
  ? rawDbPath
  : path.resolve(backendRoot, rawDbPath);

const parsedPort = Number.parseInt(process.env.PORT || '4000', 10);

export const env = {
  port: Number.isNaN(parsedPort) ? 4000 : parsedPort,
  nodeEnv: process.env.NODE_ENV?.trim() || 'development',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || '7d',
  cookieName: process.env.COOKIE_NAME?.trim() || 'taskflow_token',
  clientOrigin: process.env.CLIENT_ORIGIN?.trim() || 'http://localhost:5173',
  dbPath,
};
