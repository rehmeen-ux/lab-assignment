import { TaskService, MemoryStorage, ValidationError, NotFoundError } from './taskService.js';
import { LocalStorageRepo } from './repo.js';
import { AuthError, DEMO_EMAIL, DEMO_PASSWORD, TOKEN_KEY, ensureDemoUser, login, logout, getCurrentUser, register, userRepo } from './auth.js';
import { parseId } from './middleware.js';
const results = document.querySelector('#results');
const summary = document.querySelector('#test-summary');
let passed = 0, total = 0;
const assert = (condition, message = 'Assertion failed') => { if (!condition) throw new Error(message); };
async function expectError(fn, ErrorClass, message) {
  try { await fn(); } catch (error) {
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
const originalToken = localStorage.getItem(TOKEN_KEY);
const service = new TaskService(new MemoryStorage(), { maxTasks: 3 });
const data = { title: 'Read notes', priority: 'low' };
try {
  logout();
  await check('Initially empty; public getAll', () => assert(service.getAll().length === 0));
  await check('Unauthorized add without login', () => expectError(() => service.add(data), AuthError, 'Unauthorized'));
  await check('Wrong credentials rejected', () => expectError(() => login(DEMO_EMAIL, 'wrong'), AuthError));
  await check('Demo login issues a one-hour token', async () => {
    const token = await login(DEMO_EMAIL, DEMO_PASSWORD);
    assert(token.expiresAt > Date.now() + 3590000);
  });
  await check('Add creates task with ID and owner', () => { const item = service.add(data); assert(item.id === 1 && item.userId === getCurrentUser().id); });
  await check('Lookup accepts string ID', () => assert(service.getById('1').title === data.title));
  await check('parseId rejects abc', () => expectError(() => parseId('abc'), Error, 'Invalid ID'));
  await check('Partial update accepts done', () => assert(service.update('1', { done: true }).done));
  await check('Partial update rejects short title', () => expectError(() => service.update(1, { title: 'ab' }), ValidationError));
  await check('NotFoundError on unknown ID', () => expectError(() => service.getById(99), NotFoundError));
  await check('ValidationError on short title', () => expectError(() => service.add({ title: 'ab', priority: 'high' }), ValidationError));
  await check('ValidationError on invalid priority', () => expectError(() => service.add({ title: 'New task', priority: 'urgent' }), ValidationError));
  await check('Injected maxTasks: fourth add fails', async () => {
    service.add(data); service.add(data);
    await expectError(() => service.add(data), Error, 'Maximum');
  });
  await check('tasksOf returns tasks for a single user', () => assert(service.tasksOf(getCurrentUser().id).length === 3 && service.tasksOf(999).length === 0));
  await check('Remove deletes the task', () => { service.remove('1'); assert(service.getAll().length === 2); });
  await check('Expired token blocks update', async () => {
    localStorage.setItem(TOKEN_KEY, JSON.stringify({ value:'expired-test', expiresAt:Date.now()-1, userId:1 }));
    await expectError(() => service.update(2, { done: true }), AuthError, 'Unauthorized');
  });
  await check('Fetch loads five seed tasks; second call does not duplicate', async () => {
    const fresh = new TaskService(new MemoryStorage(), { maxTasks:20 });
    assert((await fresh.loadSeed()).length === 5 && (await fresh.loadSeed()).length === 5);
  });
  await check('LocalStorageRepo survives reconstruction', () => {
    const key = 'taskboard.repo-test';
    try {
      const repo = new LocalStorageRepo(key);
      repo.write([]);
      const saved = repo.save({ title:'Persistence check' });
      assert(new LocalStorageRepo(key).findOneBy('id', saved.id).title === 'Persistence check');
    } finally { localStorage.removeItem(key); }
  });
  await check('Registration stores SHA-256 hash, not password; duplicate rejected', async () => {
    const email = 'test-' + crypto.randomUUID() + '@taskboard.test';
    try {
      const registered = await register('Test Student', email, 'Test123!');
      const stored = userRepo().findOneBy('id', registered.id);
      assert(stored.passwordHash.length === 64 && !('password' in stored) && stored.passwordHash !== 'Test123!');
      await expectError(() => register('Test Student', email, 'Test123!'), AuthError, 'already registered');
    } finally {
      const stored = userRepo().findOneBy('email', email);
      if (stored) userRepo().delete(stored.id);
    }
  });
} finally {
  if (originalToken === null) logout(); else localStorage.setItem(TOKEN_KEY, originalToken);
}

const persistent = new TaskService(new LocalStorageRepo(), { maxTasks:20 });
const session = document.querySelector('#session');
const message = document.querySelector('#message');
const list = document.querySelector('#persistent-tasks');
function showMessage(text, isError = false) { message.textContent = text; message.className = 'mt-3 ' + (isError ? 'text-danger' : 'text-success'); }
function render() {
  const user = getCurrentUser();
  session.textContent = user ? 'Logged in as ' + user.name + ' (user #' + user.id + ')' : 'Not logged in. Try Add first to see the Unauthorized error.';
  list.replaceChildren();
  for (const task of persistent.getAll()) {
    const li = document.createElement('li'); li.className = 'task-row';
    const title = document.createElement('span'); title.textContent = task.title + ' · owner #' + task.userId;
    const badge = document.createElement('span'); badge.className = 'priority priority-' + task.priority; badge.textContent = task.priority;
    li.append(title, badge); list.append(li);
  }
}
document.querySelector('#login-form').addEventListener('submit', async event => {
  event.preventDefault();
  try { await login(document.querySelector('#email').value, document.querySelector('#password').value); showMessage('Login successful. Add a task now.'); render(); }
  catch (error) { showMessage(error.message, true); }
});
document.querySelector('#logout').addEventListener('click', () => { logout(); showMessage('Logged out.'); render(); });
document.querySelector('#persistent-form').addEventListener('submit', event => {
  event.preventDefault();
  try {
    const task = persistent.add({ title: document.querySelector('#persistent-title').value, priority:document.querySelector('#persistent-priority').value });
    showMessage('Saved "' + task.title + '". Refresh to verify persistence.'); event.target.reset(); render();
  } catch (error) { showMessage(error.message, true); }
});
try { await ensureDemoUser(); await persistent.loadSeed(); render(); }
catch (error) { showMessage(error.message, true); }
