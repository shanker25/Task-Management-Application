import { env } from '../config/env.js';
import * as userModel from '../models/userModel.js';
import { verifyAuthToken } from '../utils/jwt.js';

/**
 * Verifies the JWT stored in the httpOnly auth cookie and attaches
 * the authenticated user record to req.user.
 */
export function requireAuth(req, res, next) {
  const token = req.cookies?.[env.cookieName];
  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const payload = verifyAuthToken(token);
    const userId = Number(payload?.sub);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      return res.status(401).json({ message: 'Invalid authentication session' });
    }

    const user = userModel.findById(userId);
    if (!user) {
      return res.status(401).json({ message: 'User account no longer exists' });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired authentication session' });
  }
}
