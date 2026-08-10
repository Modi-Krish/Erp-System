/**
 * Standard API response envelope
 * All API responses follow this shape for consistency.
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: ApiError;
  pagination?: PaginationInfo;
}

export interface ApiError {
  code: string;
  message: string;
  details?: FieldError[];
}

export interface FieldError {
  field: string;
  message: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginationQuery {
  page: number;
  limit: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

/**
 * Helper to parse pagination from query params
 */
export function parsePagination(query: any): PaginationQuery {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20));
  const search = query.search?.trim() || undefined;
  const sortBy = query.sortBy || undefined;
  const sortOrder = query.sortOrder === 'DESC' ? 'DESC' : 'ASC';

  return { page, limit, search, sortBy, sortOrder };
}

/**
 * Build pagination info from total count
 */
export function buildPagination(page: number, limit: number, total: number): PaginationInfo {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}
