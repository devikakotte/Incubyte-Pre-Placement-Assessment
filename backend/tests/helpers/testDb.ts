import { pool, query } from '../../src/config/db';

/**
 * Removes all rows from every table (and resets identity sequences) so
 * each test starts from a known, empty state. Call this in a
 * `beforeEach` in every test suite.
 */
export async function clearDatabase(): Promise<void> {
  await query('TRUNCATE TABLE purchases, vehicles, users RESTART IDENTITY CASCADE');
}

export async function closeDatabase(): Promise<void> {
  await pool.end();
}
