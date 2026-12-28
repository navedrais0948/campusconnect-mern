import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Registration from '../../src/models/Registration.js';

describe('Registration model', () => {
  it('validates a valid registration with default status registered', async () => {
    const reg = new Registration({
      event: new mongoose.Types.ObjectId(),
      student: new mongoose.Types.ObjectId(),
    });
    await assert.doesNotReject(() => reg.validate());
    assert.equal(reg.status, 'registered');
    assert.ok(reg.registeredAt instanceof Date);
  });

  it('rejects missing event/student references and invalid status', async () => {
    const reg = new Registration({ status: 'waitlisted' });
    await assert.rejects(() => reg.validate(), (err) => {
      assert.ok(err.errors.event);
      assert.ok(err.errors.student);
      assert.ok(err.errors.status);
      return true;
    });
  });

  it('defines a compound unique index on { event, student }', () => {
    const indexes = Registration.schema.indexes();
    const uniquePair = indexes.find(
      ([fields, options]) => fields.event === 1 && fields.student === 1 && options.unique === true
    );
    assert.ok(uniquePair, 'Missing unique compound index on { event: 1, student: 1 }');
  });
});
