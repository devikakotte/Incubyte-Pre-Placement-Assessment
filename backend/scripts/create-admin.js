/**
 * Creates (or promotes) an ADMIN user directly in the database.
 *
 * Note: /api/auth/register now also supports creating an ADMIN account
 * directly (role picker on the sign-up form), for demo/kata convenience.
 * This script remains as a CLI alternative for provisioning an admin
 * without going through the sign-up form, and for promoting an existing
 * user to ADMIN.
 *
 * Usage (from backend/):
 *   node -r dotenv/config scripts/create-admin.js admin@cardeal.com "Admin User" "SomeStr0ngPass"
 *
 * If a user with that email already exists, they are promoted to ADMIN
 * instead of a duplicate being created.
 */
const bcrypt = require('bcrypt');
const { Pool } = require('pg');

async function main() {
  const [email, name, password] = process.argv.slice(2);

  if (!email || !name || !password) {
    console.error('Usage: node -r dotenv/config scripts/create-admin.js <email> <name> <password>');
    process.exit(1);
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('DATABASE_URL is not set. Copy .env.example to .env and fill it in first.');
    process.exit(1);
  }

  const pool = new Pool({ connectionString: databaseUrl });
  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);

  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [
      email.toLowerCase()
    ]);

    if (existing.rows[0]) {
      await pool.query("UPDATE users SET role = 'ADMIN' WHERE email = $1", [
        email.toLowerCase()
      ]);
      console.log(`Existing user ${email} promoted to ADMIN.`);
      return;
    }

    const passwordHash = await bcrypt.hash(password, saltRounds);
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'ADMIN')`,
      [name, email.toLowerCase(), passwordHash]
    );
    console.log(`Admin user created: ${email}`);
  } catch (err) {
    console.error('Failed to create admin user:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
