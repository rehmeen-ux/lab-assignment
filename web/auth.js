import { LocalStorageRepo, User } from './repo.js';

export const TOKEN_KEY = 'taskboard.token';
export const USERS_KEY = 'taskboard.users';
export const DEMO_EMAIL = 'demo@taskboard.test';
export const DEMO_PASSWORD = 'Demo123!'; // Public lab demonstration account only.

export class AuthError extends Error {
  constructor(message) { super(message); this.name = 'AuthError'; }
}

export async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const buffer = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, '0')).join('');
}
export const userRepo = () => new LocalStorageRepo(USERS_KEY);
function publicUser(user) {
  return user ? { id: user.id, name: user.name, email: user.email } : null;
}
export async function ensureDemoUser() {
  const users = userRepo();
  if (!users.findOneBy('email', DEMO_EMAIL)) {
    const hash = await hashPassword(DEMO_PASSWORD);
    // A second call may have finished while crypto was running.
    if (!users.findOneBy('email', DEMO_EMAIL)) users.save(new User('Demo Student', DEMO_EMAIL, hash));
  }
  return publicUser(users.findOneBy('email', DEMO_EMAIL));
}
export async function register(name, email, password) {
  if (typeof name !== 'string' || !name.trim()) throw new AuthError('Name is required.');
  const normalized = String(email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new AuthError('Enter a valid email address.');
  if (typeof password !== 'string' || password.length < 6) throw new AuthError('Password must contain at least 6 characters.');
  await ensureDemoUser();
  const users = userRepo();
  if (users.findOneBy('email', normalized)) throw new AuthError('Email is already registered.');
  const hash = await hashPassword(password);
  if (users.findOneBy('email', normalized)) throw new AuthError('Email is already registered.');
  return publicUser(users.save(new User(name.trim(), normalized, hash)));
}

export function getToken() {
  try {
    const token = JSON.parse(localStorage.getItem(TOKEN_KEY));
    if (token && typeof token.value === 'string' && token.value && token.expiresAt > Date.now() &&
        userRepo().findOneBy('id', token.userId)) return token;
  } catch { /* Invalid saved token is treated as expired. */ }
  localStorage.removeItem(TOKEN_KEY);
  return null;
}
export function getCurrentUser() {
  const token = getToken();
  return token ? publicUser(userRepo().findOneBy('id', token.userId)) : null;
}
export async function login(email, password) {
  await ensureDemoUser();
  const user = userRepo().findOneBy('email', String(email).trim().toLowerCase());
  if (!user || typeof password !== 'string' || user.passwordHash !== await hashPassword(password)) {
    throw new AuthError('Invalid email or password.');
  }
  const token = { value: crypto.randomUUID(), expiresAt: Date.now() + 60 * 60 * 1000, userId: user.id };
  localStorage.setItem(TOKEN_KEY, JSON.stringify(token));
  return token;
}
export function logout() { localStorage.removeItem(TOKEN_KEY); }
