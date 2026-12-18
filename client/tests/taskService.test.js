import { beforeEach, describe, expect, test, jest } from '@jest/globals';
import { MemoryStorage, TaskService, NotFoundError, ValidationError, validateTask } from '../src/services/taskService.js';
import { LocalStorageRepo } from '../src/services/repo.js';
import { AuthError, login, logout, register, DEMO_EMAIL, DEMO_PASSWORD, userRepo } from '../src/services/auth.js';

const values = new Map();
globalThis.localStorage = {
  getItem: key => values.get(key) ?? null,
  setItem: (key, value) => values.set(key, String(value)),
  removeItem: key => values.delete(key),
};
const sample = { title: 'Study JavaScript', priority: 'high' };
const originalFetch = globalThis.fetch;
beforeEach(() => {
  values.clear();
  globalThis.fetch = originalFetch;
});
describe('TaskService', () => {
  test('public lookup, string ID and NotFoundError', async () => {
    const service = new TaskService(new MemoryStorage(), { maxTasks: 3 });
    expect(service.getAll()).toEqual([]);
    expect(() => service.getById(1)).toThrow(NotFoundError);
    await login(DEMO_EMAIL, DEMO_PASSWORD);
    const item = service.add(sample);
    logout();
    expect(service.getById(String(item.id))).toEqual(item);
    expect(() => service.getById('abc')).toThrow('Invalid ID');
  });
  test('validation and partial update', async () => {
    expect(validateTask({ title: 'ab', priority: 'urgent' }).ok).toBe(false);
    expect(validateTask({ done: true }, true).ok).toBe(true);
    const service = new TaskService(new MemoryStorage(), { maxTasks: 3 });
    await login(DEMO_EMAIL, DEMO_PASSWORD);
    expect(() => service.add({ title: 'ab', priority: 'high' })).toThrow(ValidationError);
    const task = service.add(sample);
    expect(service.update(task.id, { done: true })).toMatchObject({ ...sample, done: true });
    expect(() => service.update(task.id, { priority: 'urgent' })).toThrow(ValidationError);
  });
  test('injected maximum and removal', async () => {
    const service = new TaskService(new MemoryStorage(), { maxTasks: 3 });
    await login(DEMO_EMAIL, DEMO_PASSWORD);
    const first = service.add(sample);
    service.add(sample); service.add(sample);
    expect(() => service.add(sample)).toThrow('Maximum');
    expect(service.remove(first.id)).toBe(true);
    expect(service.getAll()).toHaveLength(2);
  });
  test('mutations require a valid token', async () => {
    const service = new TaskService(new MemoryStorage(), { maxTasks: 3 });
    expect(() => service.add(sample)).toThrow(AuthError);
    const token = await login(DEMO_EMAIL, DEMO_PASSWORD);
    const task = service.add(sample);
    localStorage.setItem('taskboard.token', JSON.stringify({ ...token, expiresAt: Date.now() - 1 }));
    expect(() => service.update(task.id, { done: true })).toThrow('Unauthorized');
    expect(() => service.remove(task.id)).toThrow('Unauthorized');
  });
  test('seed is public, loads once and does not duplicate data', async () => {
    const service = new TaskService(new MemoryStorage(), { maxTasks: 20 });
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [sample] });
    expect(await service.loadSeed('tasks.json')).toHaveLength(1);
    expect(await service.loadSeed('tasks.json')).toHaveLength(1);
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });
  test('registration hashes password and persistent tasks have an owner', async () => {
    const user = await register('Test Student', 'student@example.test', 'Test123!');
    expect(userRepo().findOneBy('email', user.email).passwordHash).toMatch(/^[a-f0-9]{64}$/);
    await expect(register('Duplicate', user.email, 'Test123!')).rejects.toThrow('already registered');
    await login(user.email, 'Test123!');
    const service = new TaskService(new LocalStorageRepo(), { maxTasks: 20 });
    const saved = service.add(sample);
    expect(saved.userId).toEqual(user.id);
    const reopened = new TaskService(new LocalStorageRepo(), { maxTasks: 20 });
    expect(reopened.tasksOf(user.id)).toEqual([saved]);
  });
});
