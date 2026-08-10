import bcrypt from 'bcryptjs';
import { query } from '../config/database';

interface SeedUser {
  name: string;
  email: string;
  password: string;
  role: string;
}

const seedUsers: SeedUser[] = [
  { name: 'Admin User', email: 'admin@erp.com', password: 'admin123', role: 'ADMIN' },
  { name: 'Sales User', email: 'sales@erp.com', password: 'sales123', role: 'SALES' },
  { name: 'Warehouse User', email: 'warehouse@erp.com', password: 'warehouse123', role: 'WAREHOUSE' },
  { name: 'Accounts User', email: 'accounts@erp.com', password: 'accounts123', role: 'ACCOUNTS' },
];

async function seed() {
  console.log('🌱 Seeding database...\n');

  let adminId = '';

  for (const user of seedUsers) {
    const existing = await query('SELECT id FROM users WHERE email = $1', [user.email]);

    if (existing.rows.length > 0) {
      console.log(`  ⏭️  ${user.email} already exists, skipping`);
      if (user.role === 'ADMIN') adminId = existing.rows[0].id;
      continue;
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(user.password, salt);

    const res = await query(
      `INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id`,
      [user.name, user.email, password_hash, user.role]
    );

    if (user.role === 'ADMIN') adminId = res.rows[0].id;
    console.log(`  ✅ Created ${user.role}: ${user.email} / ${user.password}`);
  }

  // Seed Products
  const prodCheck = await query('SELECT count(*) FROM products');
  if (parseInt(prodCheck.rows[0].count) === 0) {
    console.log('  📦 Seeding Products...');
    const products = [
      ['Heavy Duty Steel Pipe', 'PIP-001', 'Plumbing', 1250.00, 500, 50, 'Zone A-1'],
      ['Copper Wiring 50m', 'WIR-050', 'Electrical', 850.50, 200, 20, 'Zone B-2'],
      ['Industrial LED Fixture', 'LED-IND', 'Electrical', 3200.00, 75, 10, 'Zone B-3'],
      ['Cement Bag 50kg', 'CEM-050', 'Construction', 450.00, 1000, 100, 'Zone C-1'],
      ['Power Drill Pro', 'DRL-PRO', 'Tools', 8900.00, 30, 5, 'Zone A-2']
    ];
    for (const p of products) {
      await query(
        `INSERT INTO products (name, sku, category, unit_price, current_stock, minimum_stock, warehouse_location) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        p
      );
    }
  } else {
    console.log('  ⏭️  Products already seeded');
  }

  // Seed Customers
  const custCheck = await query('SELECT count(*) FROM customers');
  if (parseInt(custCheck.rows[0].count) === 0) {
    console.log('  👥 Seeding Customers...');
    const customers = [
      ['Acme Corp', '9876543210', 'contact@acme.com', 'Acme Corporation', 'GST123ACME', 'DISTRIBUTOR', '123 Acme Park, Industrial Area', 'ACTIVE', '2026-09-01'],
      ['BuildRight Ltd', '9988776655', 'purchasing@buildright.com', 'BuildRight Construction', 'GST456BULD', 'WHOLESALE', '45 Builder St, Metro City', 'ACTIVE', '2026-08-20'],
      ['Global Trading', '9123456789', 'info@globaltrade.in', 'Global Trading Co', 'GST789GLOB', 'RETAIL', 'Shop 12, Market Complex', 'LEAD', '2026-08-15'],
      ['TechFix Hardware', '9871234560', 'sales@techfix.com', 'TechFix Hardware Store', '', 'RETAIL', 'Downtown Hardware Lane', 'ACTIVE', null]
    ];
    for (const c of customers) {
      await query(
        `INSERT INTO customers (name, mobile, email, business_name, gst_number, customer_type, address, status, follow_up_date) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        c
      );
    }
  } else {
    console.log('  ⏭️  Customers already seeded');
  }

  // Seed a Challan
  const challanCheck = await query('SELECT count(*) FROM challans');
  if (parseInt(challanCheck.rows[0].count) === 0 && adminId) {
    console.log('  📜 Seeding Sample Challan...');
    const custRes = await query('SELECT id FROM customers LIMIT 1');
    const prodRes = await query('SELECT id, name, sku, unit_price FROM products LIMIT 2');
    
    if (custRes.rows.length > 0 && prodRes.rows.length >= 2) {
      const customerId = custRes.rows[0].id;
      
      const challanRes = await query(
        `INSERT INTO challans (challan_number, customer_id, total_quantity, status, created_by) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        ['CH-20260810-0001', customerId, 15, 'CONFIRMED', adminId]
      );
      
      const challanId = challanRes.rows[0].id;
      const p1 = prodRes.rows[0];
      const p2 = prodRes.rows[1];

      await query(
        `INSERT INTO challan_items (challan_id, product_id, product_name_snapshot, sku_snapshot, unit_price_snapshot, quantity) VALUES ($1, $2, $3, $4, $5, $6)`,
        [challanId, p1.id, p1.name, p1.sku, p1.unit_price, 10]
      );
      await query(
        `INSERT INTO challan_items (challan_id, product_id, product_name_snapshot, sku_snapshot, unit_price_snapshot, quantity) VALUES ($1, $2, $3, $4, $5, $6)`,
        [challanId, p2.id, p2.name, p2.sku, p2.unit_price, 5]
      );

      // Deduct stock for confirmed challan
      await query(`UPDATE products SET current_stock = current_stock - 10 WHERE id = $1`, [p1.id]);
      await query(`UPDATE products SET current_stock = current_stock - 5 WHERE id = $1`, [p2.id]);

      // Add movement logs
      await query(
        `INSERT INTO stock_movements (product_id, quantity, movement_type, reason, created_by) VALUES ($1, $2, $3, $4, $5)`,
        [p1.id, 10, 'OUT', 'Sales Challan CH-20260810-0001 Confirmed', adminId]
      );
      await query(
        `INSERT INTO stock_movements (product_id, quantity, movement_type, reason, created_by) VALUES ($1, $2, $3, $4, $5)`,
        [p2.id, 5, 'OUT', 'Sales Challan CH-20260810-0001 Confirmed', adminId]
      );
    }
  } else {
    console.log('  ⏭️  Challan already seeded');
  }

  console.log('\n✅ Full Demo Seeding completed.');
  process.exit(0);
}

seed().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
