import { query } from '../config/database';
import { PaginationQuery, buildPagination } from '../types/api.types';
import { Customer, CreateCustomerRequest, UpdateCustomerRequest } from '../types/customer.types';
import { NotFoundError } from '../utils/errors';

/**
 * Get all customers with pagination, search, and filters.
 */
export async function findAll(
  pagination: PaginationQuery,
  filters: { status?: string; customer_type?: string }
) {
  const { page, limit, search, sortBy, sortOrder } = pagination;
  const offset = (page - 1) * limit;
  const params: any[] = [];
  const conditions: string[] = [];
  let paramIndex = 1;

  if (search) {
    conditions.push(
      `(name ILIKE $${paramIndex} OR business_name ILIKE $${paramIndex} OR mobile ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`
    );
    params.push(`%${search}%`);
    paramIndex++;
  }

  if (filters.status) {
    conditions.push(`status = $${paramIndex}`);
    params.push(filters.status);
    paramIndex++;
  }

  if (filters.customer_type) {
    conditions.push(`customer_type = $${paramIndex}`);
    params.push(filters.customer_type);
    paramIndex++;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderColumn = ['name', 'business_name', 'status', 'customer_type', 'created_at', 'follow_up_date'].includes(sortBy || '')
    ? sortBy
    : 'created_at';
  const order = sortOrder || 'DESC';

  // Count total
  const countResult = await query(
    `SELECT COUNT(*) as total FROM customers ${whereClause}`,
    params
  );
  const total = parseInt(countResult.rows[0].total);

  // Fetch page
  const dataResult = await query(
    `SELECT * FROM customers ${whereClause} ORDER BY ${orderColumn} ${order} LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    [...params, limit, offset]
  );

  return {
    data: dataResult.rows as Customer[],
    pagination: buildPagination(page, limit, total),
  };
}

/**
 * Get a single customer by ID.
 */
export async function findById(id: string): Promise<Customer> {
  const result = await query('SELECT * FROM customers WHERE id = $1', [id]);

  if (result.rows.length === 0) {
    throw new NotFoundError('Customer not found');
  }

  return result.rows[0];
}

/**
 * Create a new customer.
 */
export async function create(data: CreateCustomerRequest): Promise<Customer> {
  const result = await query(
    `INSERT INTO customers (name, mobile, email, business_name, gst_number, customer_type, address, status, follow_up_date, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
    [
      data.name,
      data.mobile,
      data.email,
      data.business_name,
      data.gst_number || null,
      data.customer_type,
      data.address,
      data.status,
      data.follow_up_date || null,
      data.notes || null,
    ]
  );

  return result.rows[0];
}

/**
 * Update a customer.
 */
export async function update(id: string, data: UpdateCustomerRequest): Promise<Customer> {
  // First check it exists
  await findById(id);

  const fields: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;

  const updatableFields = [
    'name', 'mobile', 'email', 'business_name', 'gst_number',
    'customer_type', 'address', 'status', 'follow_up_date', 'notes'
  ];

  for (const field of updatableFields) {
    if ((data as any)[field] !== undefined) {
      fields.push(`${field} = $${paramIndex}`);
      params.push((data as any)[field]);
      paramIndex++;
    }
  }

  if (fields.length === 0) {
    return findById(id);
  }

  fields.push(`updated_at = NOW()`);
  params.push(id);

  const result = await query(
    `UPDATE customers SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
    params
  );

  return result.rows[0];
}

/**
 * Delete a customer.
 */
export async function remove(id: string): Promise<void> {
  await findById(id);

  // Check for existing challans
  const challanCheck = await query(
    'SELECT COUNT(*) as count FROM challans WHERE customer_id = $1',
    [id]
  );

  if (parseInt(challanCheck.rows[0].count) > 0) {
    throw new NotFoundError('Cannot delete customer with existing challans');
  }

  await query('DELETE FROM customers WHERE id = $1', [id]);
}
