import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { requireRole } from '../../src/middleware/auth.js';
import { attachRequestId } from '../../src/middleware/requestId.js';
import { errorHandler, notFoundHandler } from '../../src/middleware/errorHandler.js';
import { ApiError } from '../../src/utils/ApiError.js';

const createMockRes = () => {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) {
      this.headers[k] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
};

describe('Middleware & error handler', () => {
  it('requireRole rejects unauthenticated users with 401 and wrong role with 403', () => {
    const guard = requireRole('admin');
    let err1;
    guard({}, {}, (e) => { err1 = e; });
    assert.equal(err1.statusCode, 401);

    let err2;
    guard({ user: { role: 'student' } }, {}, (e) => { err2 = e; });
    assert.equal(err2.statusCode, 403);

    let err3 = 'unset';
    guard({ user: { role: 'admin' } }, {}, (e) => { err3 = e; });
    assert.equal(err3, undefined);
  });

  it('attachRequestId generates a UUID and respects safe incoming header', () => {
    const req1 = { headers: {} };
    const res1 = createMockRes();
    attachRequestId(req1, res1, () => {});
    assert.ok(req1.requestId);
    assert.equal(res1.headers['X-Request-Id'], req1.requestId);

    const req2 = { headers: { 'x-request-id': 'abc-123_XYZ' } };
    const res2 = createMockRes();
    attachRequestId(req2, res2, () => {});
    assert.equal(req2.requestId, 'abc-123_XYZ');
  });

  it('errorHandler maps ApiError 403, CastError 400, duplicate key 11000 -> 409', () => {
    const res1 = createMockRes();
    errorHandler(new ApiError(403, 'Origin blocked'), { requestId: 'r1' }, res1, () => {});
    assert.equal(res1.statusCode, 403);
    assert.equal(res1.body.success, false);

    const res2 = createMockRes();
    errorHandler({ name: 'CastError', path: '_id', value: 'bad' }, {}, res2, () => {});
    assert.equal(res2.statusCode, 400);

    const res3 = createMockRes();
    errorHandler({ code: 11000, keyPattern: { event: 1, student: 1 } }, {}, res3, () => {});
    assert.equal(res3.statusCode, 409);
    assert.match(res3.body.message, /already registered/i);
  });

  it('notFoundHandler returns 404 JSON', () => {
    const res = createMockRes();
    notFoundHandler({ method: 'GET', originalUrl: '/api/missing' }, res);
    assert.equal(res.statusCode, 404);
    assert.equal(res.body.success, false);
  });
});
