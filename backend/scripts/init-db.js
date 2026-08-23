/**
 * Initializes the PostgreSQL database by running database/schema.sql
 * against DATABASE_URL. Alternative to running psql manually.
 *
 * Usage (from backend/):
 *   npm run db:init
 */
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

async function main() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.error('DATABASE_URL is not set. Copy .env.example to .env and fill it in first.');
    process.exit(1);
  }

  const schemaPath = path.resolve(__dirname, '../../database/schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');

  const pool = new Pool({ connectionString: databaseUrl });

  try {
    console.log(`Running schema.sql against ${databaseUrl.replace(/:[^:@]*@/, ':****@')} ...`);
    await pool.query(schemaSql);
    console.log('Database initialized successfully.');
  } catch (err) {
    console.error('Failed to initialize database:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
