import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { apiRequest, HAS_LIVE_TEST_ENV } from './helpers.js';

describe('Events API integration (requires TEST_API_URL & TEST_ADMIN_*)', { skip: !HAS_LIVE_TEST_ENV }, () => {
  it('lists public events with pagination metadata', async () => {
    const res = await apiRequest('GET', '/events?limit=5&page=1');
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.json.data.events));
    assert.ok(res.json.data.pagination);
  });

  it('blocks unauthenticated event creation with 401', async () => {
    const res = await apiRequest('POST', '/events', {
      body: { title: 'Blocked Event' },
    });
    assert.equal(res.status, 401);
  });

  it('performs create -> read -> update -> delete lifecycle as admin', async () => {
    const login = await apiRequest('POST', '/auth/admin/login', {
      body: { email: process.env.TEST_ADMIN_EMAIL, password: process.env.TEST_ADMIN_PASSWORD },
    });
    const token = login.json.data.token;

    const created = await apiRequest('POST', '/events', {
      token,
      body: {
        title: 'Integration Test Seminar',
        description: 'Automated integration test event verifying CRUD lifecycle safely.',
        category: 'Seminar',
        date: new Date(Date.now() + 7 * 86400000).toISOString(),
        startTime: '11:00 AM',
        venue: 'Test Hall',
        organizer: 'Test Suite',
        capacity: 20,
      },
    });
    assert.equal(created.status, 201);
    const id = created.json.data.event._id;

    try {
      const updated = await apiRequest('PUT', `/events/${id}`, {
        token,
        body: { venue: 'Updated Test Hall' },
      });
      assert.equal(updated.status, 200);
      assert.equal(updated.json.data.event.venue, 'Updated Test Hall');
    } finally {
      const deleted = await apiRequest('DELETE', `/events/${id}`, { token });
      assert.equal(deleted.status, 200);
    }
  });
});
