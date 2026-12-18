import { Task } from './tasks.js';
import { withLogging, parseId, requireAuth } from './middleware.js';
import { getToken } from './auth.js';

export class NotFoundError extends Error {
  constructor(message) { super(message); this.name = 'NotFoundError'; }
}
export class ValidationError extends Error {
  constructor(errors) {
    super(errors.join('; '));
    this.name = 'ValidationError';
    this.errors = errors;
  }
}

export const priorities = ['low', 'medium', 'high'];

export function validateTask(data, partial = false) {
  const errors = [];
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, errors: ['Task data must be an object.'] };
  }
  if ((!partial || 'title' in data) && (typeof data.title !== 'string' || data.title.trim().length < 3)) {
    errors.push('Title must contain at least 3 characters.');
  }
  if ((!partial || 'priority' in data) && !priorities.includes(data.priority)) {
    errors.push('Priority must be low, medium or high.');
  }
  if ('done' in data && typeof data.done !== 'boolean') errors.push('Done must be a boolean.');
  return { ok: errors.length === 0, errors };
}

// Same interface as LocalStorageRepo; dependency injection allows either to be used.
export class MemoryStorage {
  constructor(items = []) { this.items = items.map(item => ({ ...item })); }
  find() { return this.items.map(item => ({ ...item })); }
  findOneBy(field, value) { return this.find().find(item => item[field] === value); }
  save(item) {
    const id = Math.max(0, ...this.items.map(entry => entry.id)) + 1;
    const saved = { ...item, id };
    this.items.push(saved);
    return { ...saved };
  }
  update(id, data) {
    const index = this.items.findIndex(item => item.id === id);
    if (index === -1) return undefined;
    this.items[index] = { ...this.items[index], ...data, id };
    return { ...this.items[index] };
  }
  delete(id) {
    const size = this.items.length;
    this.items = this.items.filter(item => item.id !== id);
    return this.items.length !== size;
  }
}

export class TaskService {
  constructor(storage, settings) {
    this.storage = storage;
    this.settings = settings;
    const methods = ['getAll', 'getById', 'add', 'update', 'remove', 'loadSeed', 'tasksOf'];
    for (const name of methods) {
      let fn = this[name].bind(this);
      if (['add', 'update', 'remove'].includes(name)) fn = requireAuth(fn);
      this[name] = withLogging(fn, name);
    }
  }
  getAll() { return this.storage.find(); }
  getById(id) {
    id = parseId(id);
    const task = this.storage.findOneBy('id', id);
    if (!task) throw new NotFoundError('Task ' + id + ' was not found.');
    return task;
  }
  add(data) {
    const validation = validateTask(data);
    if (!validation.ok) throw new ValidationError(validation.errors);
    if (this.getAll().length >= this.settings.maxTasks) throw new Error('Maximum of ' + this.settings.maxTasks + ' tasks reached.');
    const task = new Task(data.title.trim(), data.priority, data.done ?? false, getToken().userId);
    return this.storage.save(task);
  }
  update(id, data) {
    id = parseId(id);
    this.getById(id);
    const validation = validateTask(data, true);
    if (!validation.ok) throw new ValidationError(validation.errors);
    const changes = {};
    if ('title' in data) changes.title = data.title.trim();
    if ('priority' in data) changes.priority = data.priority;
    if ('done' in data) changes.done = data.done;
    return this.storage.update(id, changes);
  }
  remove(id) {
    id = parseId(id);
    this.getById(id);
    return this.storage.delete(id);
  }
  tasksOf(userId) {
    const id = parseId(userId);
    return this.getAll().filter(task => task.userId === id);
  }
  async loadSeed(url = new URL('./tasks.json', import.meta.url)) {
    if (this.getAll().length) return this.getAll();
    const response = await fetch(url);
    if (!response.ok) throw new Error('Could not load seed tasks.');
    const items = await response.json();
    // Recheck after the asynchronous fetch to avoid duplicating an existing list.
    if (this.getAll().length) return this.getAll();
    for (const data of items.slice(0, this.settings.maxTasks)) {
      const validation = validateTask(data);
      if (!validation.ok) throw new ValidationError(validation.errors);
      this.storage.save(new Task(data.title, data.priority, data.done, data.userId, null, data.createdAt));
    }
    return this.getAll();
  }
}
