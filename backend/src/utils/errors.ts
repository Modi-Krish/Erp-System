/**
 * Custom application error classes
 * Each maps to a specific HTTP status code for the error middleware.
 */

export class AppError extends Error {
  public statusCode: number;
  public code: string;
  public details?: any[];

  constructor(message: string, statusCode: number, code: string, details?: any[]) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

/** 400 - Invalid input or business rule violation */
export class ValidationError extends AppError {
  constructor(message: string = 'Validation failed', details?: any[]) {
    super(message, 400, 'VALIDATION_ERROR', details);
  }
}

/** 401 - Invalid or missing credentials */
export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication failed') {
    super(message, 401, 'AUTHENTICATION_ERROR');
  }
}

/** 403 - Insufficient permissions */
export class AuthorizationError extends AppError {
  constructor(message: string = 'Insufficient permissions') {
    super(message, 403, 'AUTHORIZATION_ERROR');
  }
}

/** 404 - Resource not found */
export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404, 'NOT_FOUND');
  }
}

/** 409 - Duplicate resource conflict */
export class ConflictError extends AppError {
  constructor(message: string = 'Resource already exists') {
    super(message, 409, 'CONFLICT');
  }
}

/** 400 - Insufficient stock for operation */
export class InsufficientStockError extends AppError {
  constructor(message: string = 'Insufficient stock') {
    super(message, 400, 'INSUFFICIENT_STOCK');
  }
}
