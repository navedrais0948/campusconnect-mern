import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { apiRequest, HAS_LIVE_TEST_ENV } from './helpers.js';

describe('Registrations & Announcements API integration (requires TEST_API_URL & TEST_ADMIN_*)', { skip: !HAS_LIVE_TEST_ENV }, () => {
  it('lists public announcements cleanly', async () => {
    const res = await apiRequest('GET', '/announcements?limit=5');
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.json.data.announcements));
  });

  it('rejects unauthenticated access to /registrations/my and /admin/students', async () => {
    const regRes = await apiRequest('GET', '/registrations/my');
    assert.equal(regRes.status, 401);
    const stuRes = await apiRequest('GET', '/admin/students');
    assert.equal(stuRes.status, 401);
  });

  it('allows admin to create, update, and delete an announcement', async () => {
    const login = await apiRequest('POST', '/auth/admin/login', {
      body: { email: process.env.TEST_ADMIN_EMAIL, password: process.env.TEST_ADMIN_PASSWORD },
    });
    const token = login.json.data.token;

    const created = await apiRequest('POST', '/announcements', {
      token,
      body: {
        title: 'Integration Notice',
        content: 'Automated announcement test verifying publish, edit, and delete.',
        category: 'general',
      },
    });
    assert.equal(created.status, 201);
    const id = created.json.data.announcement._id;

    try {
      const updated = await apiRequest('PUT', `/announcements/${id}`, {
        token,
        body: { pinned: true },
      });
      assert.equal(updated.status, 200);
      assert.equal(updated.json.data.announcement.pinned, true);
    } finally {
      const deleted = await apiRequest('DELETE', `/announcements/${id}`, { token });
      assert.equal(deleted.status, 200);
    }
  });
});
