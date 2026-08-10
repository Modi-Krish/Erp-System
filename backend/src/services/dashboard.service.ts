import { query } from '../config/database';

export async function getDashboardStats() {
  const [
    totalCustomers,
    activeCustomers,
    totalProducts,
    totalStockCount,
    lowStockProducts,
    draftChallans,
    confirmedChallans,
    recentChallans,
    recentMovements,
  ] = await Promise.all([
    query("SELECT COUNT(*) as count FROM customers"),
    query("SELECT COUNT(*) as count FROM customers WHERE status = 'ACTIVE'"),
    query("SELECT COUNT(*) as count FROM products"),
    query("SELECT COALESCE(SUM(current_stock), 0) as sum FROM products"),
    query("SELECT COUNT(*) as count FROM products WHERE current_stock <= minimum_stock"),
    query("SELECT COUNT(*) as count FROM challans WHERE status = 'DRAFT'"),
    query("SELECT COUNT(*) as count FROM challans WHERE status = 'CONFIRMED'"),
    query(`
      SELECT ch.id, ch.challan_number, ch.status, ch.total_quantity, ch.created_at,
             c.name as customer_name, c.business_name
      FROM challans ch
      JOIN customers c ON ch.customer_id = c.id
      ORDER BY ch.created_at DESC
      LIMIT 5
    `),
    query(`
      SELECT sm.id, sm.quantity, sm.movement_type, sm.reason, sm.created_at,
             p.name as product_name, p.sku, u.name as created_by_name
      FROM stock_movements sm
      JOIN products p ON sm.product_id = p.id
      JOIN users u ON sm.created_by = u.id
      ORDER BY sm.created_at DESC
      LIMIT 5
    `),
  ]);

  return {
    kpis: {
      totalCustomers: parseInt(totalCustomers.rows[0].count, 10),
      activeCustomers: parseInt(activeCustomers.rows[0].count, 10),
      totalProducts: parseInt(totalProducts.rows[0].count, 10),
      totalStockCount: parseInt(totalStockCount.rows[0].sum, 10),
      lowStockProducts: parseInt(lowStockProducts.rows[0].count, 10),
      draftChallans: parseInt(draftChallans.rows[0].count, 10),
      confirmedChallans: parseInt(confirmedChallans.rows[0].count, 10),
    },
    recentChallans: recentChallans.rows,
    recentMovements: recentMovements.rows,
  };
}
