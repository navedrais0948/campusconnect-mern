import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Announcement, { ANNOUNCEMENT_CATEGORIES } from '../../src/models/Announcement.js';

describe('Announcement model', () => {
  it('validates a valid announcement with defaults', async () => {
    const item = new Announcement({
      title: 'Hackathon Check-In Opens Early',
      content: 'Teams may check in starting at 8:00 AM inside Innovation Center Hall A.',
      createdBy: new mongoose.Types.ObjectId(),
    });
    await assert.doesNotReject(() => item.validate());
    assert.equal(item.category, 'general');
    assert.equal(item.pinned, false);
    assert.equal(item.event, null);
  });

  it('accepts all announcement categories', async () => {
    for (const category of ANNOUNCEMENT_CATEGORIES) {
      const item = new Announcement({
        title: `Valid Notice (${category})`,
        content: 'This notice body satisfies the minimum character requirement.',
        category,
        createdBy: new mongoose.Types.ObjectId(),
      });
      await assert.doesNotReject(() => item.validate());
    }
  });

  it('rejects short title, short content, and invalid category', async () => {
    const item = new Announcement({ title: 'Hi', content: 'short', category: 'spam' });
    await assert.rejects(() => item.validate(), (err) => {
      assert.ok(err.errors.title);
      assert.ok(err.errors.content);
      assert.ok(err.errors.category);
      assert.ok(err.errors.createdBy);
      return true;
    });
  });
});
