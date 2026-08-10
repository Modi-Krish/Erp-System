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

  for (const user of seedUsers) {
    // Check if user already exists (idempotent)
    const existing = await query('SELECT id FROM users WHERE email = $1', [user.email]);

    if (existing.rows.length > 0) {
      console.log(`  ⏭️  ${user.email} already exists, skipping`);
      continue;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(user.password, salt);

    // Insert user
    await query(
      `INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4)`,
      [user.name, user.email, password_hash, user.role]
    );

    console.log(`  ✅ Created ${user.role}: ${user.email} / ${user.password}`);
  }

  console.log('\n✅ Seeding completed.');
  console.log('\nTest Credentials:');
  console.log('─────────────────────────────────────');
  seedUsers.forEach((u) => {
    console.log(`  ${u.role.padEnd(12)} ${u.email} / ${u.password}`);
  });
  console.log('─────────────────────────────────────');

  process.exit(0);
}

seed().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
