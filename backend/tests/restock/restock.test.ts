import request from 'supertest';
import { app } from '../helpers/app';
import { clearDatabase, closeDatabase } from '../helpers/testDb';
import {
  authHeader,
  createAdminAndLogin,
  createVehicleDirect,
  registerAndLogin
} from '../helpers/fixtures';

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe('POST /api/vehicles/:id/restock', () => {
  it('allows an ADMIN to restock a vehicle', async () => {
    const { token } = await createAdminAndLogin(app);
    const vehicle = await createVehicleDirect({ quantity: 2 });

    const res = await request(app)
      .post(`/api/vehicles/${vehicle.id}/restock`)
      .set(authHeader(token))
      .send({ quantity: 5 });

    expect(res.status).toBe(200);
    expect(res.body.data.vehicle.quantity).toBe(7);
  });

  it('rejects restocking with a zero or negative quantity', async () => {
    const { token } = await createAdminAndLogin(app);
    const vehicle = await createVehicleDirect({ quantity: 2 });

    const zeroRes = await request(app)
      .post(`/api/vehicles/${vehicle.id}/restock`)
      .set(authHeader(token))
      .send({ quantity: 0 });
    expect(zeroRes.status).toBe(400);

    const negativeRes = await request(app)
      .post(`/api/vehicles/${vehicle.id}/restock`)
      .set(authHeader(token))
      .send({ quantity: -5 });
    expect(negativeRes.status).toBe(400);
  });

  it('returns 404 when restocking a nonexistent vehicle', async () => {
    const { token } = await createAdminAndLogin(app);

    const res = await request(app)
      .post('/api/vehicles/999999/restock')
      .set(authHeader(token))
      .send({ quantity: 5 });

    expect(res.status).toBe(404);
  });

  it('rejects restocking by a non-admin CUSTOMER', async () => {
    const { token } = await registerAndLogin(app);
    const vehicle = await createVehicleDirect({ quantity: 2 });

    const res = await request(app)
      .post(`/api/vehicles/${vehicle.id}/restock`)
      .set(authHeader(token))
      .send({ quantity: 5 });

    expect(res.status).toBe(403);
  });

  it('rejects an unauthenticated restock attempt', async () => {
    const vehicle = await createVehicleDirect({ quantity: 2 });

    const res = await request(app)
      .post(`/api/vehicles/${vehicle.id}/restock`)
      .send({ quantity: 5 });

    expect(res.status).toBe(401);
  });
});
