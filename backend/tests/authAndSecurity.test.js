const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const request = require('supertest');

// Set test env before importing app/jwtHelper
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_unit_tests_at_least_32_chars';
process.env.JWT_EXPIRES_IN = '1h';

const { generateToken, verifyToken } = require('../utils/jwtHelper');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { buildQueryOptions, buildCaseInsensitiveRegex } = require('../utils/queryHelper');
const app = require('../app');

test('Module 3, 4, 5, 9, 10: Auth, JWT, RBAC, Validation & HTTP API Tests', async (t) => {
  await t.test('bcrypt hashes password and verifies match/mismatch', async () => {
    const hash = await bcrypt.hash('StrongPass1', 10);
    assert.notEqual(hash, 'StrongPass1');
    assert.equal(await bcrypt.compare('StrongPass1', hash), true);
    assert.equal(await bcrypt.compare('WrongPass1', hash), false);
  });

  await t.test('JWT generation, verification, invalid token, and expired token handling', () => {
    const token = generateToken({ id: 'u123', email: 'test@edu.in', role: 'STUDENT' });
    const decoded = verifyToken(token);
    assert.equal(decoded.id, 'u123');
    assert.equal(decoded.role, 'STUDENT');

    assert.throws(() => verifyToken('invalid.jwt.token'), /invalid token|jwt malformed/);

    const expiredToken = jwt.sign({ id: 'u123' }, process.env.JWT_SECRET, { expiresIn: '-1s' });
    assert.throws(() => verifyToken(expiredToken), /jwt expired/);
  });

  await t.test('RBAC middleware allows permitted roles and rejects unauthorized roles with 403', () => {
    const middleware = authorizeRoles('ADMIN', 'FACULTY');

    let nextCalled = false;
    middleware({ user: { role: 'ADMIN' } }, {}, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);

    let capturedStatus = null;
    let capturedBody = null;
    const mockRes = {
      status(code) {
        capturedStatus = code;
        return this;
      },
      json(body) {
        capturedBody = body;
        return this;
      },
    };
    middleware({ user: { role: 'STUDENT' } }, mockRes, () => {});
    assert.equal(capturedStatus, 403);
    assert.equal(capturedBody.success, false);
  });

  await t.test('QueryHelper builds pagination, sorting, and case-insensitive regex', () => {
    const opts = buildQueryOptions({ page: '2', limit: '5', sortBy: 'title', order: 'asc' }, ['title', 'createdAt']);
    assert.equal(opts.page, 2);
    assert.equal(opts.limit, 5);
    assert.equal(opts.skip, 5);
    assert.deepEqual(opts.sort, { title: 1 });

    const regex = buildCaseInsensitiveRegex('Exam');
    assert.equal(regex.test('Final exam timetable'), true);
  });

  await t.test('GET /api/health returns 200 with structured API response', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'UP');
  });

  await t.test('POST /api/auth/register rejects invalid email and weak password with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Test Student',
      email: 'not-an-email',
      password: '123',
      confirmPassword: '456',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.errors));
  });

  await t.test('Protected route /api/students rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/students');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });
});
