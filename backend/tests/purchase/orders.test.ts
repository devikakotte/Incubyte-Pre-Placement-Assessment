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

describe('GET /api/purchases', () => {
  it('rejects unauthenticated requests', async () => {
    const res = await request(app).get('/api/purchases');
    expect(res.status).toBe(401);
  });

  it('returns only the customer\'s own orders', async () => {
    const customerA = await registerAndLogin(app);
    const customerB = await registerAndLogin(app);
    const vehicle = await createVehicleDirect({ quantity: 5 });

    await request(app)
      .post(`/api/vehicles/${vehicle.id}/purchase`)
      .set(authHeader(customerA.token));
    await request(app)
      .post(`/api/vehicles/${vehicle.id}/purchase`)
      .set(authHeader(customerB.token));

    const res = await request(app).get('/api/purchases').set(authHeader(customerA.token));

    expect(res.status).toBe(200);
    expect(res.body.data.orders).toHaveLength(1);
    expect(res.body.data.orders[0].vehicleId).toBe(vehicle.id);
    // Customers should not see who-bought-what for other users.
    expect(res.body.data.orders[0].customer).toBeUndefined();
  });

  it('returns every order (with customer info) for an ADMIN', async () => {
    const customerA = await registerAndLogin(app);
    const customerB = await registerAndLogin(app);
    const admin = await createAdminAndLogin(app);
    const vehicle = await createVehicleDirect({ quantity: 5 });

    await request(app)
      .post(`/api/vehicles/${vehicle.id}/purchase`)
      .set(authHeader(customerA.token));
    await request(app)
      .post(`/api/vehicles/${vehicle.id}/purchase`)
      .set(authHeader(customerB.token));

    const res = await request(app).get('/api/purchases').set(authHeader(admin.token));

    expect(res.status).toBe(200);
    expect(res.body.data.orders).toHaveLength(2);
    expect(res.body.data.orders[0].customer).toEqual(
      expect.objectContaining({ id: expect.any(Number), email: expect.any(String) })
    );
  });

  it('includes vehicle details (make/model/image) on each order', async () => {
    const { token } = await registerAndLogin(app);
    const vehicle = await createVehicleDirect({
      make: 'Toyota',
      model: 'Fortuner',
      quantity: 2,
      imageUrl: 'https://example.com/fortuner.jpg'
    });

    await request(app).post(`/api/vehicles/${vehicle.id}/purchase`).set(authHeader(token));

    const res = await request(app).get('/api/purchases').set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.data.orders[0].vehicle).toMatchObject({
      make: 'Toyota',
      model: 'Fortuner',
      imageUrl: 'https://example.com/fortuner.jpg'
    });
  });

  it('returns an empty list when the customer has no orders', async () => {
    const { token } = await registerAndLogin(app);

    const res = await request(app).get('/api/purchases').set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.data.orders).toEqual([]);
  });
});
