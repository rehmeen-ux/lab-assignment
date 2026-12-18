// Task 2: JavaScript, ES6 and asynchronous programming examples.
export const tasks = [
  { title: 'Review lecture notes', priority: 'low', done: true },
  { title: 'Finish lab assignment', priority: 'high', done: false },
  { title: 'Prepare for quiz', priority: 'medium', done: false },
  { title: 'Read React documentation', priority: 'low', done: false },
  { title: 'Submit project proposal', priority: 'high', done: true },
  { title: 'Practice JavaScript', priority: 'medium', done: false }
];

// console.log(a) before var a prints undefined: var is hoisted and initialized to undefined.
// console.log(b) before let b throws ReferenceError: let is in the temporal dead zone until initialized.
export function countByPriority(items) {
  const counts = { low: 0, medium: 0, high: 0 };
  for (let i = 0; i < items.length; i++) {
    const { priority } = items[i];
    if (priority in counts) counts[priority]++;
  }
  return counts;
}

export const pendingTitles = items => items.filter(item => !item.done).map(({ title }) => title);

export class Task {
  constructor(title, priority = 'medium', done = false, userId = null, id = null, createdAt = new Date().toISOString()) {
    this.id = id;
    this.title = title;
    this.priority = priority;
    this.done = done;
    this.createdAt = createdAt;
    this.userId = userId;
  }
  toString() {
    return this.title + ' (' + this.priority + ') - ' + (this.done ? 'Done' : 'Pending');
  }
}
export const addTask = (items, task) => [...items, task];
export const sum = (...nums) => nums.reduce((total, number) => total + number, 0);

export function loadWithCallback(cb) {
  setTimeout(() => cb(tasks.map(item => ({ ...item }))), 350);
}
export function loadWithPromise() {
  return new Promise(resolve => loadWithCallback(resolve));
}
export async function loadWithAsync() {
  try {
    return await loadWithPromise();
  } catch (error) {
    console.error('Could not load tasks:', error);
    throw error;
  }
}
export async function runExamples() {
  console.group('Task 2 — JavaScript and ES6');
  console.log('Priority counts:', countByPriority(tasks));
  console.log('Pending titles:', pendingTitles(tasks));
  const example = new Task('Example task', 'medium');
  console.log('Task class:', example.toString());
  console.log('Spread (old/new length):', tasks.length, addTask(tasks, example).length);
  console.log('Rest sum:', sum(1, 2, 3, 4));
  await new Promise(resolve => loadWithCallback(items => { console.log('Callback:', items); resolve(); }));
  console.log('Promise:', await loadWithPromise());
  console.log('Async/await:', await loadWithAsync());
  console.groupEnd();
}
