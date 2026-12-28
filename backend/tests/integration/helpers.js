export const TEST_API_URL = process.env.TEST_API_URL || '';
export const HAS_LIVE_TEST_ENV = Boolean(
  process.env.TEST_API_URL && process.env.TEST_ADMIN_EMAIL && process.env.TEST_ADMIN_PASSWORD
);

export async function apiRequest(method, path, { token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${TEST_API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    // Non-JSON response
  }
  return { status: res.status, json, headers: res.headers };
}
