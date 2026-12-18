import { tasks } from './tasks.js';
const form = document.querySelector('#task-form');
const title = document.querySelector('#title');
const priority = document.querySelector('#priority');
const error = document.querySelector('#title-error');
const counter = document.querySelector('#title-counter');
const list = document.querySelector('#task-list');

function renderItem(task) {
  const li = document.createElement('li');
  li.className = 'task-row' + (task.done ? ' done' : '');
  const label = document.createElement('span');
  label.className = 'task-title flex-grow-1';
  label.textContent = task.title;
  const badge = document.createElement('span');
  badge.className = 'priority priority-' + task.priority;
  badge.textContent = task.priority;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-outline-danger btn-sm';
  button.textContent = 'Delete';
  button.addEventListener('click', event => { event.stopPropagation(); li.remove(); });
  li.tabIndex = 0;
  li.setAttribute('aria-label', task.title + (task.done ? ', completed' : ', pending'));
  function toggle() { task.done = !task.done; li.classList.toggle('done', task.done); li.setAttribute('aria-label', task.title + (task.done ? ', completed' : ', pending')); }
  li.addEventListener('click', toggle);
  li.addEventListener('keydown', event => { if (event.target === li && ['Enter', ' '].includes(event.key)) { event.preventDefault(); toggle(); } });
  li.append(label, badge, button);
  list.appendChild(li);
}

title.addEventListener('input', () => {
  counter.textContent = title.value.length + ' characters';
  if (title.value.trim().length >= 3) { error.textContent = ''; title.classList.remove('is-invalid'); }
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (title.value.trim().length < 3) {
    error.textContent = 'Title must contain at least 3 characters.';
    title.classList.add('is-invalid');
    title.focus();
    return;
  }
  renderItem({ title: title.value.trim(), priority: priority.value, done: false });
  form.reset();
  error.textContent = '';
  counter.textContent = '0 characters';
  title.classList.remove('is-invalid');
  title.focus();
});
tasks.forEach(task => renderItem({ ...task }));
