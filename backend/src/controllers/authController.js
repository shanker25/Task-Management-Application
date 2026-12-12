import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import * as userModel from '../models/userModel.js';
import { getAuthCookieOptions, signAuthToken } from '../utils/jwt.js';
import { formatZodErrors } from '../utils/validation.js';
import { loginSchema, registerSchema } from '../validators/authValidators.js';

const BCRYPT_SALT_ROUNDS = 12;
// Valid 60-character bcrypt hash used to keep login timing consistent when user does not exist
const DUMMY_PASSWORD_HASH =
  '$2a$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW';

function setAuthCookie(res, user) {
  const token = signAuthToken(user);
  res.cookie(env.cookieName, token, getAuthCookieOptions());
}

export async function register(req, res, next) {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: formatZodErrors(parsed.error),
      });
    }

    const { name, email, password } = parsed.data;

    const existingUser = userModel.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists',
      });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
    const user = userModel.createUser({ name, email, passwordHash });

    setAuthCookie(res, user);
    return res.status(201).json({ user });
  } catch (err) {
    if (err?.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({
        message: 'An account with this email already exists',
      });
    }
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: formatZodErrors(parsed.error),
      });
    }

    const { email, password } = parsed.data;
    const existingUser = userModel.findByEmail(email);
    const hashToCompare = existingUser ? existingUser.password_hash : DUMMY_PASSWORD_HASH;
    const passwordMatches = await bcrypt.compare(password, hashToCompare);

    if (!existingUser || !passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const safeUser = {
      id: existingUser.id,
      name: existingUser.name,
      email: existingUser.email,
      created_at: existingUser.created_at,
    };

    setAuthCookie(res, safeUser);
    return res.status(200).json({ user: safeUser });
  } catch (err) {
    return next(err);
  }
}

export function logout(_req, res) {
  const { httpOnly, sameSite, secure, path } = getAuthCookieOptions();
  res.clearCookie(env.cookieName, { httpOnly, sameSite, secure, path });
  return res.status(200).json({ message: 'Logged out successfully' });
}

export function me(req, res) {
  return res.status(200).json({ user: req.user });
}
