import request from 'supertest';
import { app } from '../helpers/app';
import { clearDatabase, closeDatabase } from '../helpers/testDb';
import { authHeader, createVehicleDirect, registerAndLogin } from '../helpers/fixtures';

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe('POST /api/vehicles/:id/purchase', () => {
  it('successfully purchases a vehicle with available stock', async () => {
    const { token } = await registerAndLogin(app);
    const vehicle = await createVehicleDirect({ quantity: 3 });

    const res = await request(app)
      .post(`/api/vehicles/${vehicle.id}/purchase`)
      .set(authHeader(token));

    expect(res.status).toBe(201);
    expect(res.body.data.vehicle.quantity).toBe(2);
    expect(res.body.data.purchase.vehicleId).toBe(vehicle.id);
  });

  it('decreases quantity by exactly 1 per purchase', async () => {
    const { token } = await registerAndLogin(app);
    const vehicle = await createVehicleDirect({ quantity: 5 });

    await request(app).post(`/api/vehicles/${vehicle.id}/purchase`).set(authHeader(token));
    const second = await request(app)
      .post(`/api/vehicles/${vehicle.id}/purchase`)
      .set(authHeader(token));

    expect(second.body.data.vehicle.quantity).toBe(3);
  });

  it('rejects a purchase when the vehicle is out of stock', async () => {
    const { token } = await registerAndLogin(app);
    const vehicle = await createVehicleDirect({ quantity: 0 });

    const res = await request(app)
      .post(`/api/vehicles/${vehicle.id}/purchase`)
      .set(authHeader(token));

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/out of stock/i);
  });

  it('never allows quantity to become negative, even under concurrent requests', async () => {
    const { token } = await registerAndLogin(app);
    const vehicle = await createVehicleDirect({ quantity: 1 });

    // Fire two purchase requests for the same single-unit vehicle at once.
    const [first, second] = await Promise.all([
      request(app).post(`/api/vehicles/${vehicle.id}/purchase`).set(authHeader(token)),
      request(app).post(`/api/vehicles/${vehicle.id}/purchase`).set(authHeader(token))
    ]);

    const statuses = [first.status, second.status].sort();
    // Exactly one should succeed (201) and the other should be rejected (409).
    expect(statuses).toEqual([201, 409]);

    const checkRes = await request(app).get(`/api/vehicles/${vehicle.id}`).set(authHeader(token));
    expect(checkRes.body.data.vehicle.quantity).toBe(0);
  });

  it('returns 404 when purchasing a nonexistent vehicle', async () => {
    const { token } = await registerAndLogin(app);

    const res = await request(app).post('/api/vehicles/999999/purchase').set(authHeader(token));

    expect(res.status).toBe(404);
  });

  it('rejects an unauthenticated purchase attempt', async () => {
    const vehicle = await createVehicleDirect({ quantity: 3 });

    const res = await request(app).post(`/api/vehicles/${vehicle.id}/purchase`);

    expect(res.status).toBe(401);
  });
});
