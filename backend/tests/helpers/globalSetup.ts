import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';

/**
 * Runs once before the entire test suite. Applies database/schema.sql to
 * TEST_DATABASE_URL so every test run starts from a known, clean schema.
 *
 * Requires TEST_DATABASE_URL to point at a dedicated test database —
 * NEVER run this against your development or production database, since
 * schema.sql drops and recreates all tables.
 */
export default async function globalSetup(): Promise<void> {
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });

  const testDatabaseUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;

  if (!testDatabaseUrl) {
    throw new Error(
      'TEST_DATABASE_URL (or DATABASE_URL) must be set in backend/.env before running tests. ' +
        'See .env.example.'
    );
  }

  const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');

  const pool = new Pool({ connectionString: testDatabaseUrl });
  try {
    await pool.query(schemaSql);
  } finally {
    await pool.end();
  }
}
