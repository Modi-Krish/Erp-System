import { query, withTransaction } from '../config/database';
import { PaginationQuery, buildPagination } from '../types/api.types';
import { Challan, CreateChallanRequest, UpdateChallanRequest, ChallanItem } from '../types/challan.types';
import { NotFoundError, ValidationError, InsufficientStockError } from '../utils/errors';

/**
 * Generate unique daily sequential challan number: CH-YYYYMMDD-XXXX
 */
async function generateChallanNumber(): Promise<string> {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
  const prefix = `CH-${dateStr}-`;

  const result = await query(
    `SELECT challan_number FROM challans WHERE challan_number LIKE $1 ORDER BY challan_number DESC LIMIT 1`,
    [`${prefix}%`]
  );

  let nextSeq = 1;
  if (result.rows.length > 0) {
    const lastNum = result.rows[0].challan_number;
    const parts = lastNum.split('-');
    if (parts.length === 3) {
      nextSeq = parseInt(parts[2], 10) + 1;
    }
  }

  return `${prefix}${String(nextSeq).padStart(4, '0')}`;
}

/**
 * Get all challans with pagination and filters.
 */
export async function findAll(
  pagination: PaginationQuery,
  filters: { status?: string; customer_id?: string }
) {
  const { page, limit, search, sortBy, sortOrder } = pagination;
  const offset = (page - 1) * limit;
  const params: any[] = [];
  const conditions: string[] = [];
  let paramIndex = 1;

  if (search) {
    conditions.push(
      `(ch.challan_number ILIKE $${paramIndex} OR c.name ILIKE $${paramIndex} OR c.business_name ILIKE $${paramIndex} OR u.name ILIKE $${paramIndex})`
    );
    params.push(`%${search}%`);
    paramIndex++;
  }

  if (filters.status) {
    conditions.push(`ch.status = $${paramIndex}`);
    params.push(filters.status);
    paramIndex++;
  }

  if (filters.customer_id) {
    conditions.push(`ch.customer_id = $${paramIndex}`);
    params.push(filters.customer_id);
    paramIndex++;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderColumn = ['created_at', 'challan_number', 'total_quantity', 'status'].includes(sortBy || '')
    ? `ch.${sortBy}`
    : 'ch.created_at';
  const order = sortOrder || 'DESC';

  const countResult = await query(
    `SELECT COUNT(*) as total 
     FROM challans ch
     JOIN customers c ON ch.customer_id = c.id
     JOIN users u ON ch.created_by = u.id
     ${whereClause}`,
    params
  );
  const total = parseInt(countResult.rows[0].total);

  const dataResult = await query(
    `SELECT 
       ch.*,
       c.name as customer_name,
       c.business_name as customer_business_name,
       u.name as created_by_name
     FROM challans ch
     JOIN customers c ON ch.customer_id = c.id
     JOIN users u ON ch.created_by = u.id
     ${whereClause}
     ORDER BY ${orderColumn} ${order}
     LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    [...params, limit, offset]
  );

  return {
    data: dataResult.rows as Challan[],
    pagination: buildPagination(page, limit, total),
  };
}

/**
 * Get single challan details including joined items and snapshots.
 */
export async function findById(id: string): Promise<Challan> {
  const challanResult = await query(
    `SELECT 
       ch.*,
       c.name as customer_name,
       c.business_name as customer_business_name,
       u.name as created_by_name
     FROM challans ch
     JOIN customers c ON ch.customer_id = c.id
     JOIN users u ON ch.created_by = u.id
     WHERE ch.id = $1`,
    [id]
  );

  if (challanResult.rows.length === 0) {
    throw new NotFoundError('Challan not found');
  }

  const itemsResult = await query(
    `SELECT * FROM challan_items WHERE challan_id = $1`,
    [id]
  );

  const challan = challanResult.rows[0] as Challan;
  challan.items = itemsResult.rows as ChallanItem[];

  return challan;
}

/**
 * Create a Sales Challan (default status: DRAFT)
 * Stores product snapshots (name, sku, unit price).
 */
export async function create(data: CreateChallanRequest, userId: string): Promise<Challan> {
  const newChallanId = await withTransaction(async (client) => {
    // 1. Verify customer exists
    const customerRes = await client.query('SELECT id FROM customers WHERE id = $1', [data.customer_id]);
    if (customerRes.rows.length === 0) {
      throw new NotFoundError('Customer not found');
    }

    if (!data.items || data.items.length === 0) {
      throw new ValidationError('At least one product item is required');
    }

    // 2. Fetch products and create snapshots
    let totalQuantity = 0;
    const itemSnapshots: any[] = [];

    for (const item of data.items) {
      const prodRes = await client.query(
        'SELECT id, name, sku, unit_price FROM products WHERE id = $1',
        [item.product_id]
      );

      if (prodRes.rows.length === 0) {
        throw new NotFoundError(`Product with ID '${item.product_id}' not found`);
      }

      const prod = prodRes.rows[0];
      totalQuantity += item.quantity;

      itemSnapshots.push({
        product_id: prod.id,
        product_name_snapshot: prod.name,
        sku_snapshot: prod.sku,
        unit_price_snapshot: prod.unit_price,
        quantity: item.quantity,
      });
    }

    // 3. Generate challan number
    const challanNumber = await generateChallanNumber();

    // 4. Insert Challan
    const challanRes = await client.query(
      `INSERT INTO challans (challan_number, customer_id, total_quantity, status, created_by)
       VALUES ($1, $2, $3, 'DRAFT', $4)
       RETURNING *`,
      [challanNumber, data.customer_id, totalQuantity, userId]
    );

    const newChallanId = challanRes.rows[0].id;

    // 5. Insert Challan Items
    for (const item of itemSnapshots) {
      await client.query(
        `INSERT INTO challan_items (challan_id, product_id, product_name_snapshot, sku_snapshot, unit_price_snapshot, quantity)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [newChallanId, item.product_id, item.product_name_snapshot, item.sku_snapshot, item.unit_price_snapshot, item.quantity]
      );
    }

    return newChallanId;
  });

  return findById(newChallanId);
}

/**
 * Update a DRAFT Challan
 */
export async function update(id: string, data: UpdateChallanRequest): Promise<Challan> {
  await withTransaction(async (client) => {
    const existingRes = await client.query('SELECT status FROM challans WHERE id = $1', [id]);
    if (existingRes.rows.length === 0) {
      throw new NotFoundError('Challan not found');
    }

    if (existingRes.rows[0].status !== 'DRAFT') {
      throw new ValidationError(`Cannot modify a challan with status '${existingRes.rows[0].status}'`);
    }

    let customerId = data.customer_id;
    if (customerId) {
      const custCheck = await client.query('SELECT id FROM customers WHERE id = $1', [customerId]);
      if (custCheck.rows.length === 0) {
        throw new NotFoundError('Customer not found');
      }
    }

    if (data.items && data.items.length > 0) {
      // Re-calculate items & snapshots
      await client.query('DELETE FROM challan_items WHERE challan_id = $1', [id]);

      let totalQuantity = 0;
      for (const item of data.items) {
        const prodRes = await client.query(
          'SELECT id, name, sku, unit_price FROM products WHERE id = $1',
          [item.product_id]
        );

        if (prodRes.rows.length === 0) {
          throw new NotFoundError(`Product with ID '${item.product_id}' not found`);
        }

        const prod = prodRes.rows[0];
        totalQuantity += item.quantity;

        await client.query(
          `INSERT INTO challan_items (challan_id, product_id, product_name_snapshot, sku_snapshot, unit_price_snapshot, quantity)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [id, prod.id, prod.name, prod.sku, prod.unit_price, item.quantity]
        );
      }

      await client.query(
        'UPDATE challans SET total_quantity = $1, updated_at = NOW() WHERE id = $2',
        [totalQuantity, id]
      );
    }

    if (customerId) {
      await client.query(
        'UPDATE challans SET customer_id = $1, updated_at = NOW() WHERE id = $2',
        [customerId, id]
      );
    }

    return id;
  });

  return findById(id);
}

/**
 * CONFIRM Challan:
 * 1. Transaction safety.
 * 2. SELECT FOR UPDATE on products to validate inventory.
 * 3. Throw InsufficientStockError if quantity > stock.
 * 4. Deduct stock & create OUT stock movement.
 * 5. Update status to CONFIRMED.
 */
export async function confirmChallan(id: string, userId: string): Promise<Challan> {
  await withTransaction(async (client) => {
    // Check challan
    const challanRes = await client.query('SELECT * FROM challans WHERE id = $1 FOR UPDATE', [id]);
    if (challanRes.rows.length === 0) {
      throw new NotFoundError('Challan not found');
    }

    const challan = challanRes.rows[0];
    if (challan.status !== 'DRAFT') {
      throw new ValidationError(`Challan is already '${challan.status}' and cannot be confirmed`);
    }

    // Fetch items
    const itemsRes = await client.query('SELECT * FROM challan_items WHERE challan_id = $1', [id]);
    const items = itemsRes.rows;

    if (items.length === 0) {
      throw new ValidationError('Challan contains no items');
    }

    // Lock all items & check stock availability first
    for (const item of items) {
      const prodRes = await client.query(
        'SELECT id, name, sku, current_stock FROM products WHERE id = $1 FOR UPDATE',
        [item.product_id]
      );

      if (prodRes.rows.length === 0) {
        throw new NotFoundError(`Product '${item.product_name_snapshot}' (${item.sku_snapshot}) no longer exists`);
      }

      const prod = prodRes.rows[0];
      if (prod.current_stock < item.quantity) {
        throw new InsufficientStockError(
          `Insufficient stock for SKU '${item.sku_snapshot}' (${item.product_name_snapshot}). Available: ${prod.current_stock}, Requested: ${item.quantity}`
        );
      }
    }

    // Deduct stock and log stock movements
    for (const item of items) {
      // Deduct stock
      await client.query(
        'UPDATE products SET current_stock = current_stock - $1, updated_at = NOW() WHERE id = $2',
        [item.quantity, item.product_id]
      );

      // Record Stock Movement OUT
      await client.query(
        `INSERT INTO stock_movements (product_id, quantity, movement_type, reason, created_by)
         VALUES ($1, $2, 'OUT', $3, $4)`,
        [
          item.product_id,
          item.quantity,
          `Sales Challan #${challan.challan_number} Confirmation`,
          userId,
        ]
      );
    }

    // Update status to CONFIRMED
    await client.query(
      "UPDATE challans SET status = 'CONFIRMED', updated_at = NOW() WHERE id = $1",
      [id]
    );

    return id;
  });

  return findById(id);
}

/**
 * CANCEL Challan
 * If the challan is CONFIRMED, this refunds the stock and logs IN movements.
 */
export async function cancelChallan(id: string, userId: string): Promise<Challan> {
  await withTransaction(async (client) => {
    // 1. Check current status
    const challanRes = await client.query('SELECT * FROM challans WHERE id = $1 FOR UPDATE', [id]);
    if (challanRes.rows.length === 0) {
      throw new NotFoundError('Challan not found');
    }

    const challan = challanRes.rows[0];
    if (challan.status === 'CANCELLED') {
      throw new ValidationError('Challan is already cancelled');
    }

    // 2. If it was CONFIRMED, refund stock
    if (challan.status === 'CONFIRMED') {
      const itemsRes = await client.query('SELECT * FROM challan_items WHERE challan_id = $1', [id]);
      const items = itemsRes.rows;

      for (const item of items) {
        // Increment stock
        await client.query(
          'UPDATE products SET current_stock = current_stock + $1, updated_at = NOW() WHERE id = $2',
          [item.quantity, item.product_id]
        );

        // Record Stock Movement IN
        await client.query(
          `INSERT INTO stock_movements (product_id, quantity, movement_type, reason, created_by)
           VALUES ($1, $2, 'IN', $3, $4)`,
          [
            item.product_id,
            item.quantity,
            `Sales Challan #${challan.challan_number} Cancellation`,
            userId,
          ]
        );
      }
    }

    // 3. Update status to CANCELLED
    await client.query(
      "UPDATE challans SET status = 'CANCELLED', updated_at = NOW() WHERE id = $1",
      [id]
    );
    return id;
  });

  return findById(id);
}
