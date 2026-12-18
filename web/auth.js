// Task 5 demo account. Task 6 replaces the comparison with a hashed repository.
export const TOKEN_KEY = 'taskboard.token';
export const DEMO_EMAIL = 'demo@taskboard.test';
export const DEMO_PASSWORD = 'Demo123!';

export class AuthError extends Error {
  constructor(message) { super(message); this.name = 'AuthError'; }
}
export function getToken() {
  try {
    const token = JSON.parse(localStorage.getItem(TOKEN_KEY));
    if (token && typeof token.value === 'string' && token.value && token.expiresAt > Date.now()) return token;
  } catch { /* Invalid saved token is treated as expired. */ }
  localStorage.removeItem(TOKEN_KEY);
  return null;
}
export function login(email, password) {
  if (email !== DEMO_EMAIL || password !== DEMO_PASSWORD) throw new AuthError('Invalid email or password.');
  const token = { value: crypto.randomUUID(), expiresAt: Date.now() + 60 * 60 * 1000, userId: 1 };
  localStorage.setItem(TOKEN_KEY, JSON.stringify(token));
  return token;
}
export function logout() { localStorage.removeItem(TOKEN_KEY); }
