import { Request, Response, NextFunction } from 'express';
import { AuthorizationError } from '../utils/errors';
import { UserRole } from '../types/user.types';

/**
 * Role-based authorization middleware factory.
 * Returns middleware that checks if req.user.role is in the allowed roles.
 * Must be used AFTER authMiddleware.
 * 
 * Usage: authorize('ADMIN', 'SALES')
 */
export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AuthorizationError('Authentication required');
    }

    if (!allowedRoles.includes(req.user.role as UserRole)) {
      throw new AuthorizationError(
        `Role '${req.user.role}' is not authorized to access this resource`
      );
    }

    next();
  };
}
