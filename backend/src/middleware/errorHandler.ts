import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

interface ErrorResponseBody {
  success: false;
  message: string;
  stack?: string;
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  let statusCode = 500;
  let message = 'Internal server error';

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err instanceof Error) {
    // Unexpected error — never leak internals to the client, but log
    // the real message/stack for the developer.
    // eslint-disable-next-line no-console
    console.error('Unhandled error:', err);
    message = env.nodeEnv === 'development' ? err.message : 'Internal server error';
  }

  const body: ErrorResponseBody = { success: false, message };

  if (env.nodeEnv === 'development' && err instanceof Error) {
    body.stack = err.stack;
  }

  res.status(statusCode).json(body);
}
