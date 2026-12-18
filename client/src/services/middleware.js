import { AuthError, getToken } from './auth.js';

export function withLogging(fn, name) {
  return function (...args) {
    console.log('[TaskService] ' + name + ' arguments:', args);
    try {
      const result = fn.apply(this, args);
      if (result instanceof Promise) {
        return result.then(value => { console.log('[TaskService] ' + name + ' result:', value); return value; })
          .catch(error => { console.error('[TaskService] ' + name + ' error:', error.message); throw error; });
      }
      console.log('[TaskService] ' + name + ' result:', result);
      return result;
    } catch (error) {
      console.error('[TaskService] ' + name + ' error:', error.message);
      throw error;
    }
  };
}

export function parseId(value) {
  if (typeof value !== 'number' && typeof value !== 'string') throw new Error('Invalid ID.');
  if (typeof value === 'string' && !/^\d+$/.test(value.trim())) throw new Error('Invalid ID: ' + value);
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) throw new Error('Invalid ID: ' + value);
  return id;
}

export function requireAuth(fn) {
  return function (...args) {
    if (!getToken()) throw new AuthError('Unauthorized: Please log in.');
    return fn.apply(this, args);
  };
}
