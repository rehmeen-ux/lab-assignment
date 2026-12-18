import { TaskService, MemoryStorage, ValidationError, NotFoundError } from './taskService.js';
const results = document.querySelector('#results');
const summary = document.querySelector('#test-summary');
let passed = 0, total = 0;
const assert = (condition, message = 'Assertion failed') => { if (!condition) throw new Error(message); };
function expectError(fn, ErrorClass, message) {
  try { fn(); } catch (error) {
    assert(error instanceof ErrorClass, 'Wrong error type: ' + error.name);
    if (message) assert(error.message.includes(message), 'Wrong error message: ' + error.message);
    return;
  }
  throw new Error('Expected an error.');
}
async function check(name, fn) {
  total++;
  const li = document.createElement('li');
  try { await fn(); passed++; li.className = 'test-pass'; li.textContent = 'PASS — ' + name; }
  catch (error) { li.className = 'test-fail'; li.textContent = 'FAIL — ' + name + ': ' + error.message; }
  results.append(li);
  summary.textContent = passed + ' / ' + total + ' checks passed';
}

const service = new TaskService(new MemoryStorage(), { maxTasks: 3 });
const data = { title: 'Read notes', priority: 'low' };
await check('Initially empty', () => assert(service.getAll().length === 0));
await check('Add creates a task with an ID', () => assert(service.add(data).id === 1));
await check('Lookup returns the task', () => assert(service.getById(1).title === data.title));
await check('Partial update', () => assert(service.update(1, { done: true }).done));
await check('NotFoundError on unknown ID', () => expectError(() => service.getById(99), NotFoundError));
await check('ValidationError on short title', () => expectError(() => service.add({ title: 'ab', priority: 'high' }), ValidationError));
await check('Injected maxTasks: fourth add fails', () => {
  service.add(data); service.add(data);
  expectError(() => service.add(data), Error, 'Maximum');
});
await check('Remove deletes the task', () => { service.remove(1); assert(service.getAll().length === 2); });
await check('Fetch loads five seed tasks', async () => {
  const fresh = new TaskService(new MemoryStorage(), { maxTasks: 20 });
  assert((await fresh.loadSeed()).length === 5);
});
