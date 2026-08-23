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

describe('POST /api/vehicles (create)', () => {
  it('allows an ADMIN to create a vehicle', async () => {
    const { token } = await createAdminAndLogin(app);

    const res = await request(app)
      .post('/api/vehicles')
      .set(authHeader(token))
      .send({ make: 'Toyota', model: 'Camry', category: 'Sedan', price: 28000, quantity: 5 });

    expect(res.status).toBe(201);
    expect(res.body.data.vehicle).toMatchObject({
      make: 'Toyota',
      model: 'Camry',
      category: 'Sedan',
      price: 28000,
      quantity: 5
    });
    expect(res.body.data.vehicle.id).toEqual(expect.any(Number));
  });

  it('rejects vehicle creation with negative price', async () => {
    const { token } = await createAdminAndLogin(app);

    const res = await request(app)
      .post('/api/vehicles')
      .set(authHeader(token))
      .send({ make: 'Toyota', model: 'Camry', category: 'Sedan', price: -100, quantity: 5 });

    expect(res.status).toBe(400);
  });

  it('accepts and persists the extended catalog fields', async () => {
    const { token } = await createAdminAndLogin(app);

    const res = await request(app)
      .post('/api/vehicles')
      .set(authHeader(token))
      .send({
        make: 'Toyota',
        model: 'Fortuner',
        category: 'SUV',
        price: 3250000,
        quantity: 2,
        year: 2023,
        fuelType: 'Diesel',
        transmission: 'Automatic',
        mileage: 14.5,
        engine: '2.8L Diesel',
        seatingCapacity: 7,
        imageUrl: 'https://example.com/fortuner.jpg',
        description: 'A rugged, spacious SUV.'
      });

    expect(res.status).toBe(201);
    expect(res.body.data.vehicle).toMatchObject({
      year: 2023,
      fuelType: 'Diesel',
      transmission: 'Automatic',
      mileage: 14.5,
      engine: '2.8L Diesel',
      seatingCapacity: 7,
      imageUrl: 'https://example.com/fortuner.jpg',
      description: 'A rugged, spacious SUV.'
    });
  });

  it('creates a vehicle successfully when extended fields are omitted', async () => {
    const { token } = await createAdminAndLogin(app);

    const res = await request(app)
      .post('/api/vehicles')
      .set(authHeader(token))
      .send({ make: 'Honda', model: 'Civic', category: 'Sedan', price: 24500, quantity: 3 });

    expect(res.status).toBe(201);
    expect(res.body.data.vehicle.year).toBeNull();
    expect(res.body.data.vehicle.imageUrl).toBeNull();
  });
});

describe('GET /api/vehicles (list)', () => {
  it('returns all vehicles for an authenticated user', async () => {
    const { token } = await registerAndLogin(app);
    await createVehicleDirect({ make: 'Honda', model: 'Civic' });
    await createVehicleDirect({ make: 'Ford', model: 'Mustang' });

    const res = await request(app).get('/api/vehicles').set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.data.vehicles).toHaveLength(2);
  });

  it('rejects unauthenticated requests', async () => {
    const res = await request(app).get('/api/vehicles');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/vehicles/search', () => {
  beforeEach(async () => {
    await createVehicleDirect({
      make: 'Toyota',
      model: 'Camry',
      category: 'Sedan',
      price: '28000.00'
    });
    await createVehicleDirect({
      make: 'Toyota',
      model: 'RAV4',
      category: 'SUV',
      price: '32000.00'
    });
    await createVehicleDirect({
      make: 'Honda',
      model: 'Civic',
      category: 'Sedan',
      price: '24000.00'
    });
  });

  it('searches by make', async () => {
    const { token } = await registerAndLogin(app);
    const res = await request(app)
      .get('/api/vehicles/search')
      .query({ make: 'Toyota' })
      .set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.data.vehicles).toHaveLength(2);
    expect(res.body.data.vehicles.every((v: { make: string }) => v.make === 'Toyota')).toBe(true);
  });

  it('searches by model', async () => {
    const { token } = await registerAndLogin(app);
    const res = await request(app)
      .get('/api/vehicles/search')
      .query({ model: 'Civic' })
      .set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.data.vehicles).toHaveLength(1);
    expect(res.body.data.vehicles[0].model).toBe('Civic');
  });

  it('searches by category', async () => {
    const { token } = await registerAndLogin(app);
    const res = await request(app)
      .get('/api/vehicles/search')
      .query({ category: 'SUV' })
      .set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.data.vehicles).toHaveLength(1);
    expect(res.body.data.vehicles[0].category).toBe('SUV');
  });

  it('searches by price range', async () => {
    const { token } = await registerAndLogin(app);
    const res = await request(app)
      .get('/api/vehicles/search')
      .query({ minPrice: 25000, maxPrice: 30000 })
      .set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.data.vehicles).toHaveLength(1);
    expect(res.body.data.vehicles[0].model).toBe('Camry');
  });

  it('combines multiple filters together', async () => {
    const { token } = await registerAndLogin(app);
    const res = await request(app)
      .get('/api/vehicles/search')
      .query({ make: 'Toyota', category: 'SUV', minPrice: 20000, maxPrice: 50000 })
      .set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.data.vehicles).toHaveLength(1);
    expect(res.body.data.vehicles[0].model).toBe('RAV4');
  });

  it('sorts results by price ascending', async () => {
    const { token } = await registerAndLogin(app);
    const res = await request(app)
      .get('/api/vehicles/search')
      .query({ sortBy: 'price', sortOrder: 'asc' })
      .set(authHeader(token));

    expect(res.status).toBe(200);
    const prices = res.body.data.vehicles.map((v: { price: number }) => v.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it('sorts results by price descending', async () => {
    const { token } = await registerAndLogin(app);
    const res = await request(app)
      .get('/api/vehicles/search')
      .query({ sortBy: 'price', sortOrder: 'desc' })
      .set(authHeader(token));

    expect(res.status).toBe(200);
    const prices = res.body.data.vehicles.map((v: { price: number }) => v.price);
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  it('filters by availability=inStock', async () => {
    await createVehicleDirect({ make: 'Ford', model: 'OutOfStockCar', quantity: 0 });
    const { token } = await registerAndLogin(app);

    const res = await request(app)
      .get('/api/vehicles/search')
      .query({ availability: 'inStock' })
      .set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.data.vehicles.every((v: { quantity: number }) => v.quantity > 0)).toBe(true);
    expect(
      res.body.data.vehicles.some((v: { model: string }) => v.model === 'OutOfStockCar')
    ).toBe(false);
  });

  it('filters by availability=outOfStock', async () => {
    await createVehicleDirect({ make: 'Ford', model: 'OutOfStockCar', quantity: 0 });
    const { token } = await registerAndLogin(app);

    const res = await request(app)
      .get('/api/vehicles/search')
      .query({ availability: 'outOfStock' })
      .set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.data.vehicles).toHaveLength(1);
    expect(res.body.data.vehicles[0].model).toBe('OutOfStockCar');
  });
});

describe('PUT /api/vehicles/:id (update)', () => {
  it('allows an ADMIN to update a vehicle', async () => {
    const { token } = await createAdminAndLogin(app);
    const vehicle = await createVehicleDirect();

    const res = await request(app)
      .put(`/api/vehicles/${vehicle.id}`)
      .set(authHeader(token))
      .send({ price: 30000 });

    expect(res.status).toBe(200);
    expect(res.body.data.vehicle.price).toBe(30000);
  });

  it('returns 404 when updating a nonexistent vehicle', async () => {
    const { token } = await createAdminAndLogin(app);

    const res = await request(app)
      .put('/api/vehicles/999999')
      .set(authHeader(token))
      .send({ price: 30000 });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/vehicles/:id', () => {
  it('allows an ADMIN to delete a vehicle', async () => {
    const { token } = await createAdminAndLogin(app);
    const vehicle = await createVehicleDirect();

    const res = await request(app).delete(`/api/vehicles/${vehicle.id}`).set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('returns 404 when deleting a nonexistent vehicle', async () => {
    const { token } = await createAdminAndLogin(app);

    const res = await request(app).delete('/api/vehicles/999999').set(authHeader(token));

    expect(res.status).toBe(404);
  });
});
