import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ApiError } from '../../src/utils/ApiError.js';
import { env } from '../../src/config/env.js';
import { signToken, verifyToken } from '../../src/utils/token.js';

describe('ApiError and token utilities', () => {
  it('constructs operational ApiError with statusCode and details', () => {
    const err = new ApiError(403, 'Forbidden', [{ field: 'role', message: 'Admin only' }]);
    assert.equal(err.statusCode, 403);
    assert.equal(err.message, 'Forbidden');
    assert.equal(err.isOperational, true);
    assert.deepEqual(err.details, [{ field: 'role', message: 'Admin only' }]);
  });

  it('signs and verifies JWT payload cleanly and rejects tampering', () => {
    const original = env.jwtSecret;
    env.jwtSecret = 'unit-test-secret-key-at-least-32-characters-long';
    try {
      const token = signToken({ _id: '507f1f77bcf86cd799439011', role: 'student' });
      const decoded = verifyToken(token);
      assert.equal(decoded.id, '507f1f77bcf86cd799439011');
      assert.equal(decoded.role, 'student');
      assert.throws(() => verifyToken(`${token}tamper`));
    } finally {
      env.jwtSecret = original;
    }
  });

  it('throws 500 ApiError when JWT_SECRET is missing', () => {
    const original = env.jwtSecret;
    env.jwtSecret = '';
    try {
      assert.throws(
        () => signToken({ _id: '123', role: 'student' }),
        (err) => err instanceof ApiError && err.statusCode === 500
      );
      assert.throws(
        () => verifyToken('anything'),
        (err) => err instanceof ApiError && err.statusCode === 500
      );
    } finally {
      env.jwtSecret = original;
    }
  });
});
