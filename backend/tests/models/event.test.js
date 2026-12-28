import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Event, { EVENT_CATEGORIES, EVENT_STATUSES } from '../../src/models/Event.js';

const validPayload = () => ({
  title: 'Cloud Architecture Workshop',
  description: 'Learn scalable REST API deployment and observability on modern cloud platforms.',
  category: EVENT_CATEGORIES[0],
  date: new Date(Date.now() + 7 * 86400000),
  startTime: '10:00 AM',
  endTime: '12:30 PM',
  venue: 'Auditorium B',
  organizer: 'CS Society',
  capacity: 100,
  createdBy: new mongoose.Types.ObjectId(),
});

describe('Event model', () => {
  it('validates a well-formed event', async () => {
    const ev = new Event(validPayload());
    await assert.doesNotReject(() => ev.validate());
    assert.equal(ev.status, 'upcoming');
    assert.equal(ev.featured, false);
  });

  it('accepts all defined categories and statuses', async () => {
    for (const category of EVENT_CATEGORIES) {
      const ev = new Event({ ...validPayload(), category });
      await assert.doesNotReject(() => ev.validate());
    }
    for (const status of EVENT_STATUSES) {
      const ev = new Event({ ...validPayload(), status });
      await assert.doesNotReject(() => ev.validate());
    }
  });

  it('rejects invalid category, capacity bounds, and short description', async () => {
    const ev = new Event({
      ...validPayload(),
      title: 'Hi',
      description: 'Too short',
      category: 'Unknown',
      capacity: 0,
    });
    await assert.rejects(() => ev.validate(), (err) => {
      assert.ok(err.errors.title);
      assert.ok(err.errors.description);
      assert.ok(err.errors.category);
      assert.ok(err.errors.capacity);
      return true;
    });
  });

  it('validates imageUrl protocol when provided', async () => {
    const bad = new Event({ ...validPayload(), imageUrl: 'javascript:alert(1)' });
    await assert.rejects(() => bad.validate(), (err) => Boolean(err.errors.imageUrl));

    const ok = new Event({ ...validPayload(), imageUrl: 'https://images.unsplash.com/photo-1' });
    await assert.doesNotReject(() => ok.validate());
  });
});
