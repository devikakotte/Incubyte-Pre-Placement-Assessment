import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import { env } from './env';

export const pool = new Pool({
  connectionString: env.databaseUrl
});

pool.on('error', (err) => {
  // Unexpected errors on idle clients — log and let the process supervisor
  // (nodemon/ts-node-dev in dev, a process manager in prod) restart if needed.
  // eslint-disable-next-line no-console
  console.error('Unexpected PostgreSQL pool error:', err);
});

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  return pool.query<T>(text, params);
}

export async function getClient(): Promise<PoolClient> {
  return pool.connect();
}

/**
 * Runs the given work inside a single transaction. Commits on success,
 * rolls back on any thrown error. Used for operations that must be
 * atomic, such as decrementing vehicle stock and recording a purchase.
 */
export async function withTransaction<T>(
  work: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
