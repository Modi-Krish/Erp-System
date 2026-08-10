import { query, withTransaction } from '../config/database';
import { PaginationQuery, buildPagination } from '../types/api.types';
import { StockMovement, CreateMovementRequest } from '../types/inventory.types';
import { NotFoundError, InsufficientStockError } from '../utils/errors';

/**
 * Get all stock movements with pagination and filters.
 */
export async function getMovements(
  pagination: PaginationQuery,
  filters: { product_id?: string; movement_type?: string }
) {
  const { page, limit, search, sortBy, sortOrder } = pagination;
  const offset = (page - 1) * limit;
  const params: any[] = [];
  const conditions: string[] = [];
  let paramIndex = 1;

  if (search) {
    conditions.push(
      `(p.name ILIKE $${paramIndex} OR p.sku ILIKE $${paramIndex} OR sm.reason ILIKE $${paramIndex} OR u.name ILIKE $${paramIndex})`
    );
    params.push(`%${search}%`);
    paramIndex++;
  }

  if (filters.product_id) {
    conditions.push(`sm.product_id = $${paramIndex}`);
    params.push(filters.product_id);
    paramIndex++;
  }

  if (filters.movement_type) {
    conditions.push(`sm.movement_type = $${paramIndex}`);
    params.push(filters.movement_type);
    paramIndex++;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderColumn = ['created_at', 'quantity', 'movement_type'].includes(sortBy || '')
    ? `sm.${sortBy}`
    : 'sm.created_at';
  const order = sortOrder || 'DESC';

  const countResult = await query(
    `SELECT COUNT(*) as total 
     FROM stock_movements sm
     JOIN products p ON sm.product_id = p.id
     JOIN users u ON sm.created_by = u.id
     ${whereClause}`,
    params
  );
  const total = parseInt(countResult.rows[0].total);

  const dataResult = await query(
    `SELECT 
       sm.*,
       p.name as product_name,
       p.sku as product_sku,
       u.name as created_by_name
     FROM stock_movements sm
     JOIN products p ON sm.product_id = p.id
     JOIN users u ON sm.created_by = u.id
     ${whereClause}
     ORDER BY ${orderColumn} ${order}
     LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    [...params, limit, offset]
  );

  return {
    data: dataResult.rows as StockMovement[],
    pagination: buildPagination(page, limit, total),
  };
}

/**
 * Manual stock adjustment (IN or OUT) executed in a transaction.
 */
export async function createMovement(
  data: CreateMovementRequest,
  userId: string
): Promise<StockMovement> {
  return withTransaction(async (client) => {
    // 1. Lock and check product stock
    const productResult = await client.query(
      'SELECT id, name, current_stock FROM products WHERE id = $1 FOR UPDATE',
      [data.product_id]
    );

    if (productResult.rows.length === 0) {
      throw new NotFoundError('Product not found');
    }

    const product = productResult.rows[0];
    let newStock = product.current_stock;

    if (data.movement_type === 'IN') {
      newStock += data.quantity;
    } else {
      if (product.current_stock < data.quantity) {
        throw new InsufficientStockError(
          `Insufficient stock for product '${product.name}'. Available: ${product.current_stock}, Requested: ${data.quantity}`
        );
      }
      newStock -= data.quantity;
    }

    // 2. Update stock
    await client.query(
      'UPDATE products SET current_stock = $1, updated_at = NOW() WHERE id = $2',
      [newStock, data.product_id]
    );

    // 3. Create stock movement record
    const movementResult = await client.query(
      `INSERT INTO stock_movements (product_id, quantity, movement_type, reason, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [data.product_id, data.quantity, data.movement_type, data.reason, userId]
    );

    // Fetch joined details for return
    const joined = await client.query(
      `SELECT 
         sm.*,
         p.name as product_name,
         p.sku as product_sku,
         u.name as created_by_name
       FROM stock_movements sm
       JOIN products p ON sm.product_id = p.id
       JOIN users u ON sm.created_by = u.id
       WHERE sm.id = $1`,
      [movementResult.rows[0].id]
    );

    return joined.rows[0];
  });
}
