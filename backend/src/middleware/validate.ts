import { NextFunction, Request, Response } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { AppError } from '../utils/AppError';

type RequestPart = 'body' | 'query' | 'params';

/**
 * Validates `req[part]` against the given Zod schema. On success, the
 * parsed (and coerced/defaulted) value replaces `req[part]` so
 * downstream handlers can trust its shape. On failure, forwards a 400
 * AppError with a readable message to the centralized error handler.
 */
export function validate(schema: AnyZodObject, part: RequestPart = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse(req[part]);
      (req as unknown as Record<RequestPart, unknown>)[part] = parsed;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const message = err.errors.map((e) => e.message).join('; ');
        next(AppError.badRequest(message));
        return;
      }
      next(err);
    }
  };
}
