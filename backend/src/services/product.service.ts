import { query } from '../config/database';
import { PaginationQuery, buildPagination } from '../types/api.types';
import { Product, CreateProductRequest, UpdateProductRequest } from '../types/product.types';
import { NotFoundError, ConflictError } from '../utils/errors';

/**
 * Get all products with pagination, search, and filters.
 */
export async function findAll(
  pagination: PaginationQuery,
  filters: { category?: string; stockStatus?: string }
) {
  const { page, limit, search, sortBy, sortOrder } = pagination;
  const offset = (page - 1) * limit;
  const params: any[] = [];
  const conditions: string[] = [];
  let paramIndex = 1;

  if (search) {
    conditions.push(
      `(name ILIKE $${paramIndex} OR sku ILIKE $${paramIndex} OR category ILIKE $${paramIndex})`
    );
    params.push(`%${search}%`);
    paramIndex++;
  }

  if (filters.category) {
    conditions.push(`category = $${paramIndex}`);
    params.push(filters.category);
    paramIndex++;
  }

  if (filters.stockStatus === 'low') {
    conditions.push('current_stock <= minimum_stock');
  } else if (filters.stockStatus === 'out') {
    conditions.push('current_stock = 0');
  } else if (filters.stockStatus === 'available') {
    conditions.push('current_stock > minimum_stock');
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderColumn = ['name', 'sku', 'category', 'unit_price', 'current_stock', 'created_at'].includes(sortBy || '')
    ? sortBy
    : 'created_at';
  const order = sortOrder || 'DESC';

  const countResult = await query(
    `SELECT COUNT(*) as total FROM products ${whereClause}`,
    params
  );
  const total = parseInt(countResult.rows[0].total);

  const dataResult = await query(
    `SELECT * FROM products ${whereClause} ORDER BY ${orderColumn} ${order} LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    [...params, limit, offset]
  );

  return {
    data: dataResult.rows as Product[],
    pagination: buildPagination(page, limit, total),
  };
}

/**
 * Get a single product by ID.
 */
export async function findById(id: string): Promise<Product> {
  const result = await query('SELECT * FROM products WHERE id = $1', [id]);

  if (result.rows.length === 0) {
    throw new NotFoundError('Product not found');
  }

  return result.rows[0];
}

/**
 * Create a new product.
 */
export async function create(data: CreateProductRequest): Promise<Product> {
  // Check SKU uniqueness
  const existing = await query('SELECT id FROM products WHERE sku = $1', [data.sku]);
  if (existing.rows.length > 0) {
    throw new ConflictError(`Product with SKU '${data.sku}' already exists`);
  }

  const result = await query(
    `INSERT INTO products (name, sku, category, unit_price, current_stock, minimum_stock, warehouse_location)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [data.name, data.sku, data.category, data.unit_price, data.current_stock, data.minimum_stock, data.warehouse_location]
  );

  return result.rows[0];
}

/**
 * Update a product.
 */
export async function update(id: string, data: UpdateProductRequest): Promise<Product> {
  await findById(id);

  // Check SKU uniqueness if being updated
  if (data.sku) {
    const existing = await query('SELECT id FROM products WHERE sku = $1 AND id != $2', [data.sku, id]);
    if (existing.rows.length > 0) {
      throw new ConflictError(`Product with SKU '${data.sku}' already exists`);
    }
  }

  const fields: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;

  const updatableFields = [
    'name', 'sku', 'category', 'unit_price', 'current_stock', 'minimum_stock', 'warehouse_location'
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
    `UPDATE products SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
    params
  );

  return result.rows[0];
}

/**
 * Delete a product.
 */
export async function remove(id: string): Promise<void> {
  await findById(id);

  // Check for existing stock movements or challan items
  const movementCheck = await query(
    'SELECT COUNT(*) as count FROM stock_movements WHERE product_id = $1',
    [id]
  );
  if (parseInt(movementCheck.rows[0].count) > 0) {
    throw new ConflictError('Cannot delete product with existing stock movements');
  }

  const challanCheck = await query(
    'SELECT COUNT(*) as count FROM challan_items WHERE product_id = $1',
    [id]
  );
  if (parseInt(challanCheck.rows[0].count) > 0) {
    throw new ConflictError('Cannot delete product with existing challan references');
  }

  await query('DELETE FROM products WHERE id = $1', [id]);
}

/**
 * Get distinct categories for filtering.
 */
export async function getCategories(): Promise<string[]> {
  const result = await query('SELECT DISTINCT category FROM products ORDER BY category');
  return result.rows.map((r: any) => r.category);
}
