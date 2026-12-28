import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import User from '../../src/models/User.js';

describe('User model', () => {
  it('validates a valid student document', async () => {
    const user = new User({
      name: 'Priya Sharma',
      email: 'priya@campus.edu',
      password: 'SecurePassword123',
      studentId: 'CS2026-101',
      department: 'Computer Science',
      year: '3rd Year',
      phone: '+91 98765 43210',
    });
    await assert.doesNotReject(() => user.validate());
    assert.equal(user.role, 'student');
  });

  it('rejects invalid email and short password', async () => {
    const user = new User({ name: 'A', email: 'not-an-email', password: 'short' });
    await assert.rejects(() => user.validate(), (err) => {
      assert.ok(err.errors.name);
      assert.ok(err.errors.email);
      assert.ok(err.errors.password);
      return true;
    });
  });

  it('rejects invalid phone number and invalid academic year', async () => {
    const user = new User({
      name: 'Valid Name',
      email: 'valid@campus.edu',
      password: 'SecurePassword123',
      phone: 'abc!!!',
      year: '10th Year',
    });
    await assert.rejects(() => user.validate(), (err) => {
      assert.ok(err.errors.phone);
      assert.ok(err.errors.year);
      return true;
    });
  });

  it('hashes password in pre-save hook and verifies comparePassword', async () => {
    const user = new User({
      name: 'Hash Tester',
      email: 'hash@campus.edu',
      password: 'StrongPassword#9',
    });
    const hashHook = User.schema.s.hooks._pres.get('save').find((h) => h.fn.name === 'hashPassword');
    assert.ok(hashHook, 'hashPassword pre-save hook should exist');
    await hashHook.fn.call(user);
    assert.ok(user.password.startsWith('$2'));
    assert.equal(await user.comparePassword('StrongPassword#9'), true);
    assert.equal(await user.comparePassword('WrongPassword'), false);
  });

  it('strips password and __v from JSON serialization', () => {
    const user = new User({
      name: 'Safe User',
      email: 'safe@campus.edu',
      password: 'StrongPassword#9',
    });
    const json = user.toJSON();
    assert.equal('password' in json, false);
    assert.equal('__v' in json, false);
    assert.equal(json.email, 'safe@campus.edu');
  });
});
