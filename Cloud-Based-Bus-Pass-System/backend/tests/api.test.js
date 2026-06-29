const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { app } = require('../src/server');
const User = require('../src/models/User');
const Route = require('../src/models/Route');
const Bus = require('../src/models/Bus');
const Schedule = require('../src/models/Schedule');

let mongod;
let authToken;
let adminToken;
let testRoute;
let testBus;
let testSchedule;
let testUserId;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongod.stop();
});

afterEach(async () => {
  // Don't clear all collections between tests - we need state to persist in some tests
});

// ─── AUTH TESTS ───────────────────────────────────────────────────────────────

describe('Authentication', () => {
  test('POST /api/auth/register — creates a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'test@example.com', phone: '+919876543210', password: 'Test@1234' });

    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('test@example.com');
    expect(res.body.user.role).toBe('user');
    authToken = res.body.token;
    testUserId = res.body.user._id;
  });

  test('POST /api/auth/register — rejects duplicate email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Duplicate', email: 'test@example.com', phone: '+919876543211', password: 'Test@1234' });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/already exists/i);
  });

  test('POST /api/auth/register — rejects weak password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Weak', email: 'weak@example.com', phone: '+919876543212', password: '123' });

    expect(res.statusCode).toBe(400);
  });

  test('POST /api/auth/login — returns token for valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'Test@1234' });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.name).toBe('Test User');
  });

  test('POST /api/auth/login — rejects wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'wrongpassword' });

    expect(res.statusCode).toBe(401);
  });

  test('GET /api/auth/me — returns user with valid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.user.email).toBe('test@example.com');
  });

  test('GET /api/auth/me — rejects request without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });

  test('POST /api/auth/logout — clears auth cookie', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
  });

  test('POST /api/auth/register — creates admin with correct secret', async () => {
    process.env.ADMIN_SECRET = 'test-admin-secret';
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Admin User', email: 'admin@example.com', phone: '+919876543213', password: 'Admin@1234', role: 'admin', adminSecret: 'test-admin-secret' });

    expect(res.statusCode).toBe(201);
    expect(res.body.user.role).toBe('admin');
    adminToken = res.body.token;
  });
});

// ─── ROUTES TESTS ─────────────────────────────────────────────────────────────

describe('Routes API', () => {
  test('GET /api/routes — returns active routes publicly', async () => {
    await Route.create({
      routeNumber: 'TEST-01', name: 'Test Route',
      origin: { name: 'Origin', code: 'ORI' }, destination: { name: 'Dest', code: 'DST' },
      totalDistance: 30, estimatedDuration: 60,
      fare: { baseFare: 50, perKmRate: 2, concessionRates: { student: 0.5, senior: 0.5, disabled: 0.25, employee: 0.75 } },
      passTypes: [{ type: 'monthly', price: 1000, validDays: 30 }],
      isActive: true,
    });
    const res = await request(app).get('/api/routes');
    expect(res.statusCode).toBe(200);
    expect(res.body.routes.length).toBeGreaterThan(0);
    testRoute = res.body.routes[0];
  });

  test('POST /api/routes — admin can create route', async () => {
    const res = await request(app)
      .post('/api/routes')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        routeNumber: 'TEST-02', name: 'Admin Created Route',
        origin: { name: 'City A', code: 'CTA' }, destination: { name: 'City B', code: 'CTB' },
        totalDistance: 50, estimatedDuration: 90,
        fare: { baseFare: 80, perKmRate: 2, concessionRates: { student: 0.5, senior: 0.5, disabled: 0.25, employee: 0.75 } },
        passTypes: [{ type: 'monthly', price: 1500, validDays: 30 }],
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.route.routeNumber).toBe('TEST-02');
  });

  test('POST /api/routes — user cannot create route', async () => {
    const res = await request(app)
      .post('/api/routes')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ routeNumber: 'UNAUTH-01', name: 'Unauthorized', origin: { name: 'X', code: 'X' }, destination: { name: 'Y', code: 'Y' }, totalDistance: 10, estimatedDuration: 20, fare: { baseFare: 20, perKmRate: 1 } });
    expect(res.statusCode).toBe(403);
  });
});

// ─── SCHEDULES TESTS ──────────────────────────────────────────────────────────

describe('Schedules API', () => {
  beforeAll(async () => {
    testBus = await Bus.create({
      busNumber: 'TEST-BUS-001', registrationNumber: 'TT01AA1234',
      model: 'Test Bus', type: 'AC', totalSeats: 10, status: 'active',
    });
    testSchedule = await Schedule.create({
      route: testRoute._id, bus: testBus._id,
      departureTime: '09:00', arrivalTime: '10:00',
      date: new Date(Date.now() + 86400000), // tomorrow
      availableSeats: 10, status: 'scheduled',
    });
  });

  test('GET /api/schedules — returns schedules for a route', async () => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const res = await request(app)
      .get(`/api/schedules?routeId=${testRoute._id}&date=${tomorrow}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.schedules)).toBe(true);
  });

  test('GET /api/schedules/:id/seats — returns seat map', async () => {
    const res = await request(app)
      .get(`/api/schedules/${testSchedule._id}/seats`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.seats)).toBe(true);
    expect(res.body.seats.length).toBe(10);
  });
});

// ─── BOOKINGS TESTS ───────────────────────────────────────────────────────────

describe('Bookings API', () => {
  let bookingId;

  test('POST /api/bookings — creates booking and reserves seats', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        scheduleId: testSchedule._id,
        boardingStop: 'Origin', droppingStop: 'Dest',
        passengers: [{ name: 'Test Passenger', age: 25, gender: 'male', seatNumber: '1A', concession: 'none' }],
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.booking.status).toBe('pending');
    expect(res.body.booking.totalPassengers).toBe(1);
    bookingId = res.body.booking._id;
  });

  test('GET /api/bookings — returns user bookings', async () => {
    const res = await request(app)
      .get('/api/bookings')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.bookings.length).toBeGreaterThan(0);
  });

  test('GET /api/bookings/:id — returns booking detail', async () => {
    const res = await request(app)
      .get(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.booking._id).toBe(bookingId);
  });

  test('PUT /api/bookings/:id/cancel — cancels pending booking', async () => {
    const res = await request(app)
      .put(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ reason: 'Change of plans' });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('GET /api/bookings — requires authentication', async () => {
    const res = await request(app).get('/api/bookings');
    expect(res.statusCode).toBe(401);
  });
});

// ─── ADMIN TESTS ──────────────────────────────────────────────────────────────

describe('Admin API', () => {
  test('GET /api/admin/dashboard — admin can access dashboard', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.stats).toBeDefined();
    expect(res.body.stats.users).toBeDefined();
    expect(res.body.stats.bookings).toBeDefined();
    expect(res.body.stats.revenue).toBeDefined();
  });

  test('GET /api/admin/dashboard — user cannot access admin routes', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(403);
  });

  test('GET /api/admin/users — returns paginated user list', async () => {
    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.users)).toBe(true);
  });

  test('GET /api/admin/bookings — returns all bookings', async () => {
    const res = await request(app)
      .get('/api/admin/bookings')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.bookings)).toBe(true);
  });
});

// ─── HEALTH CHECK ─────────────────────────────────────────────────────────────

describe('Health Check', () => {
  test('GET /health — returns 200 OK', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('OK');
  });
});
