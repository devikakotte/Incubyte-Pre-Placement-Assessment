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

describe('Role-based authorization', () => {
  it('CUSTOMER cannot add a vehicle', async () => {
    const { token } = await registerAndLogin(app);

    const res = await request(app)
      .post('/api/vehicles')
      .set(authHeader(token))
      .send({ make: 'Toyota', model: 'Camry', category: 'Sedan', price: 28000, quantity: 5 });

    expect(res.status).toBe(403);
  });

  it('CUSTOMER cannot update a vehicle', async () => {
    const { token } = await registerAndLogin(app);
    const vehicle = await createVehicleDirect();

    const res = await request(app)
      .put(`/api/vehicles/${vehicle.id}`)
      .set(authHeader(token))
      .send({ price: 1000 });

    expect(res.status).toBe(403);
  });

  it('CUSTOMER cannot delete a vehicle', async () => {
    const { token } = await registerAndLogin(app);
    const vehicle = await createVehicleDirect();

    const res = await request(app).delete(`/api/vehicles/${vehicle.id}`).set(authHeader(token));

    expect(res.status).toBe(403);
  });

  it('CUSTOMER cannot restock a vehicle', async () => {
    const { token } = await registerAndLogin(app);
    const vehicle = await createVehicleDirect();

    const res = await request(app)
      .post(`/api/vehicles/${vehicle.id}/restock`)
      .set(authHeader(token))
      .send({ quantity: 5 });

    expect(res.status).toBe(403);
  });

  it('ADMIN can perform every admin-only operation', async () => {
    const { token } = await createAdminAndLogin(app);

    const createRes = await request(app)
      .post('/api/vehicles')
      .set(authHeader(token))
      .send({ make: 'BMW', model: 'X5', category: 'SUV', price: 68000, quantity: 1 });
    expect(createRes.status).toBe(201);
    const vehicleId = createRes.body.data.vehicle.id;

    const updateRes = await request(app)
      .put(`/api/vehicles/${vehicleId}`)
      .set(authHeader(token))
      .send({ price: 65000 });
    expect(updateRes.status).toBe(200);

    const restockRes = await request(app)
      .post(`/api/vehicles/${vehicleId}/restock`)
      .set(authHeader(token))
      .send({ quantity: 3 });
    expect(restockRes.status).toBe(200);

    const deleteRes = await request(app)
      .delete(`/api/vehicles/${vehicleId}`)
      .set(authHeader(token));
    expect(deleteRes.status).toBe(200);
  });

  it('both CUSTOMER and ADMIN can view and search vehicles', async () => {
    await createVehicleDirect();
    const { token: userToken } = await registerAndLogin(app);
    const { token: adminToken } = await createAdminAndLogin(app);

    const userRes = await request(app).get('/api/vehicles').set(authHeader(userToken));
    const adminRes = await request(app).get('/api/vehicles').set(authHeader(adminToken));

    expect(userRes.status).toBe(200);
    expect(adminRes.status).toBe(200);
  });
});
