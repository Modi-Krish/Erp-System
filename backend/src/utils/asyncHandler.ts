import { Request, Response, NextFunction } from 'express';

/**
 * Wraps async route handlers to catch rejected promises and pass them to error middleware.
 * Express 5 handles this natively, but this wrapper ensures compatibility.
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
