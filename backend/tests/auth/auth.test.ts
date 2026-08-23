import request from 'supertest';
import { app } from '../helpers/app';
import { clearDatabase, closeDatabase } from '../helpers/testDb';
import { VALID_PASSWORD, authHeader, registerAndLogin } from '../helpers/fixtures';

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe('POST /api/auth/register', () => {
  it('registers a new user successfully and defaults role to CUSTOMER', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: VALID_PASSWORD
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('jane@example.com');
    expect(res.body.data.user.role).toBe('CUSTOMER');
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('creates an ADMIN account when role=ADMIN is explicitly chosen at sign-up', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Dealer Admin', email: 'dealeradmin@example.com', password: VALID_PASSWORD, role: 'ADMIN' });

    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('ADMIN');
    expect(res.body.data.token).toEqual(expect.any(String));
  });

  it('rejects registration with an invalid role value', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Bad Role', email: 'badrole@example.com', password: VALID_PASSWORD, role: 'SUPERUSER' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('rejects duplicate email registration', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane Doe', email: 'dup@example.com', password: VALID_PASSWORD });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane Two', email: 'dup@example.com', password: VALID_PASSWORD });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('rejects registration with missing required fields', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'a@example.com' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('rejects registration with an invalid email address', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane', email: 'not-an-email', password: VALID_PASSWORD });

    expect(res.status).toBe(400);
  });

  it('rejects registration with a password that does not meet requirements', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane', email: 'jane2@example.com', password: 'short' });

    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  it('logs in successfully with correct credentials', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Login User', email: 'login@example.com', password: VALID_PASSWORD });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: VALID_PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user.email).toBe('login@example.com');
  });

  it('rejects login with an invalid password', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Login User', email: 'wrongpass@example.com', password: VALID_PASSWORD });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'wrongpass@example.com', password: 'WrongPassword1' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects login for an email that does not exist', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ghost@example.com', password: VALID_PASSWORD });

    expect(res.status).toBe(401);
  });

  it('rejects login with a malformed email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'not-an-email', password: VALID_PASSWORD });

    expect(res.status).toBe(400);
  });
});

describe('JWT authentication middleware', () => {
  it('allows access to a protected route with a valid token', async () => {
    const { token } = await registerAndLogin(app);

    const res = await request(app).get('/api/auth/me').set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.data.user).toBeDefined();
  });

  it('rejects a request with no Authorization header', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
  });

  it('rejects a request with an invalid/garbage JWT', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set({ Authorization: 'Bearer this.is.not.a.valid.jwt' });

    expect(res.status).toBe(401);
  });
});
