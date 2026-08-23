import request from 'supertest';
import { Application } from 'express';
import { hashPassword } from '../../src/utils/password';
import { query } from '../../src/config/db';
import { UserRow, VehicleRow } from '../../src/types';

export const VALID_PASSWORD = 'Password123';

export async function registerAndLogin(
  app: Application,
  overrides: Partial<{ name: string; email: string; password: string }> = {}
): Promise<{ token: string; userId: number; email: string }> {
  const email = overrides.email ?? `user${Date.now()}${Math.random()}@example.com`;
  const payload = {
    name: overrides.name ?? 'Test User',
    email,
    password: overrides.password ?? VALID_PASSWORD
  };

  const res = await request(app).post('/api/auth/register').send(payload);
  return { token: res.body.data.token, userId: res.body.data.user.id, email };
}

/**
 * Creates an ADMIN user directly via the database (bypassing the API,
 * exactly as a real deployment would via the create-admin script) and
 * returns a valid JWT for them by logging in through the API.
 */
export async function createAdminAndLogin(
  app: Application,
  overrides: Partial<{ name: string; email: string; password: string }> = {}
): Promise<{ token: string; userId: number; email: string }> {
  const email = overrides.email ?? `admin${Date.now()}${Math.random()}@example.com`;
  const password = overrides.password ?? VALID_PASSWORD;
  const passwordHash = await hashPassword(password);

  const result = await query<UserRow>(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'ADMIN') RETURNING id`,
    [overrides.name ?? 'Test Admin', email, passwordHash]
  );

  const loginRes = await request(app).post('/api/auth/login').send({ email, password });

  return { token: loginRes.body.data.token, userId: result.rows[0].id, email };
}

export interface VehicleOverrides {
  make?: string;
  model?: string;
  category?: string;
  price?: number | string;
  quantity?: number;
  imageUrl?: string;
}

export async function createVehicleDirect(overrides: VehicleOverrides = {}): Promise<{
  id: number;
  price: number;
  quantity: number;
}> {
  const result = await query<VehicleRow>(
    `INSERT INTO vehicles (make, model, category, price, quantity, image_url)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [
      overrides.make ?? 'Toyota',
      overrides.model ?? 'Camry',
      overrides.category ?? 'Sedan',
      overrides.price ?? '28000.00',
      overrides.quantity ?? 5,
      overrides.imageUrl ?? null
    ]
  );

  const row = result.rows[0];
  return { id: row.id, price: parseFloat(row.price), quantity: row.quantity };
}

export function authHeader(token: string): { Authorization: string } {
  return { Authorization: `Bearer ${token}` };
}
