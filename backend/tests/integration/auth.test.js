import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { apiRequest, HAS_LIVE_TEST_ENV } from './helpers.js';

describe('Auth API integration (requires TEST_API_URL & TEST_ADMIN_*)', { skip: !HAS_LIVE_TEST_ENV }, () => {
  it('blocks unauthenticated access to /auth/me with 401', async () => {
    const res = await apiRequest('GET', '/auth/me');
    assert.equal(res.status, 401);
  });

  it('rejects invalid credentials on student and admin login', async () => {
    const s = await apiRequest('POST', '/auth/login', {
      body: { email: 'nonexistent@example.test', password: 'WrongPassword123' },
    });
    assert.equal(s.status, 401);
    const a = await apiRequest('POST', '/auth/admin/login', {
      body: { email: 'nonexistent@example.test', password: 'WrongPassword123' },
    });
    assert.equal(a.status, 401);
  });

  it('allows seeded test admin to sign in on admin portal only', async () => {
    const adminRes = await apiRequest('POST', '/auth/admin/login', {
      body: { email: process.env.TEST_ADMIN_EMAIL, password: process.env.TEST_ADMIN_PASSWORD },
    });
    assert.equal(adminRes.status, 200);
    assert.equal(adminRes.json.data.user.role, 'admin');

    const studentPortal = await apiRequest('POST', '/auth/login', {
      body: { email: process.env.TEST_ADMIN_EMAIL, password: process.env.TEST_ADMIN_PASSWORD },
    });
    assert.equal(studentPortal.status, 403);
  });
});
