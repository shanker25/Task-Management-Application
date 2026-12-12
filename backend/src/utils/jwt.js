import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Signs a JWT containing the authenticated user's subject identifier.
 */
export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: String(user.id),
      email: user.email,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

/**
 * Verifies a JWT and returns the decoded payload.
 */
export function verifyAuthToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

/**
 * Cookie settings for storing the JWT in an httpOnly cookie.
 */
export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    path: '/',
    maxAge: SEVEN_DAYS_MS,
  };
}
