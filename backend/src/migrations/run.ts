import fs from 'fs';
import path from 'path';
import { query } from '../config/database';

async function runMigrations() {
  console.log('🔄 Running database migrations...\n');

  const migrationsDir = path.resolve(__dirname);
  const files = fs.readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  if (files.length === 0) {
    console.log('No migration files found.');
    return;
  }

  for (const file of files) {
    const filePath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(filePath, 'utf-8');

    console.log(`  Running: ${file}`);
    try {
      await query(sql);
      console.log(`  ✅ ${file} completed`);
    } catch (error: any) {
      console.error(`  ❌ ${file} failed:`, error.message);
      throw error;
    }
  }

  console.log('\n✅ All migrations completed successfully.');
  process.exit(0);
}

runMigrations().catch((error) => {
  console.error('Migration failed:', error);
  process.exit(1);
});
