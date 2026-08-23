import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';

/**
 * Reusable admin authorization middleware. Must run AFTER `authenticate`
 * so that req.user is already populated. Rejects any user whose role
 * is not ADMIN with a 403.
 */
export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(AppError.unauthorized('Authentication required'));
    return;
  }

  if (req.user.role !== 'ADMIN') {
    next(AppError.forbidden('This action requires administrator privileges'));
    return;
  }

  next();
}
