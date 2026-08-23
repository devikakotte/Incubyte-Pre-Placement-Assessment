import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';
import { verifyToken } from '../utils/jwt';

/**
 * Reusable JWT authentication middleware.
 *
 * - Reads the Authorization header.
 * - Extracts the Bearer token.
 * - Verifies the token's signature and expiry.
 * - Attaches the decoded { userId, role } payload to req.user.
 * - Rejects missing or invalid tokens with 401.
 */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    next(AppError.unauthorized('Missing or malformed Authorization header'));
    return;
  }

  const token = header.slice('Bearer '.length).trim();

  if (!token) {
    next(AppError.unauthorized('Missing authentication token'));
    return;
  }

  try {
    const payload = verifyToken(token);
    req.user = payload;
    next();
  } catch {
    next(AppError.unauthorized('Invalid or expired authentication token'));
  }
}
