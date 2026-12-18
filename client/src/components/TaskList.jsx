import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getTasks, taskService } from '../services';
import { setTasks, toggleDone, removeTask } from '../store/tasksSlice';
import { useAuth } from '../context/AuthContext';
import useAsync from '../hooks/useAsync';
import Card from './Card';
import TaskItem from './TaskItem';

export default function TaskList() {
  const { data, loading, error } = useAsync(getTasks);
  const dispatch = useDispatch();
  const tasks = useSelector(state => state.tasks.items);
  const { token } = useAuth();
  const [search, setSearch] = useState('');
  const [actionError, setActionError] = useState('');
  const searchRef = useRef(null);

  useEffect(() => { searchRef.current?.focus(); }, []);
  useEffect(() => { if (data) dispatch(setTasks(data)); }, [data, dispatch]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return tasks.filter(task => task.title.toLowerCase().includes(term));
  }, [tasks, search]);
  const doneCount = useMemo(() => tasks.filter(task => task.done).length, [tasks]);
  const progress = tasks.length ? Math.round(doneCount / tasks.length * 100) : 0;

  function toggle(task) {
    try {
      taskService.update(task.id, { done: !task.done });
      dispatch(toggleDone(task.id));
      setActionError('');
    } catch (err) { setActionError(err.message); }
  }
  function remove(task) {
    try {
      taskService.remove(task.id);
      dispatch(removeTask(task.id));
      setActionError('');
    } catch (err) { setActionError(err.message); }
  }
  return <main className="dashboard wrap">
    <div className="page-heading">
      <div><h1>Your task board</h1><p className="subtext">Plan your work and make progress, one task at a time.</p></div>
      <Link className="btn" to="/add">＋ Add task</Link>
    </div>
    <section className="stats" aria-label="Task statistics">
      <div className="stat"><span>Total tasks</span><strong>{tasks.length}</strong><span>Across your board</span></div>
      <div className="stat"><span>Pending</span><strong>{tasks.length - doneCount}</strong><span>Ready to complete</span></div>
      <div className="stat"><span>Completed</span><strong>{doneCount}</strong><span>{progress}% complete</span><div className="progress-track" role="progressbar" aria-label="Completion" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100"><span style={{ width: progress + '%' }} /></div></div>
    </section>
    <Card>
      <div className="list-heading">
        <div><h2>All tasks</h2><p className="subtext">{filtered.length} of {tasks.length} tasks</p></div>
        <input ref={searchRef} className="search" type="search" value={search} aria-label="Search tasks" placeholder="Search tasks…" onChange={event => setSearch(event.target.value)} />
      </div>
      {!token && <p className="note"><Link to="/login"><strong>Log in</strong></Link> to add, complete or delete tasks. You can browse the list without an account.</p>}
      {loading && <p role="status">Loading tasks…</p>}
      {error && <p className="alert" role="alert">{error.message}</p>}
      {actionError && <p className="alert" role="alert">{actionError}</p>}
      {!loading && !error && filtered.length === 0 && <p className="empty">{search ? 'No tasks match your search.' : 'No tasks yet. Add one to get started.'}</p>}
      {!loading && !error && filtered.map(task =>
        <TaskItem key={task.id} title={task.title} priority={task.priority} done={task.done}
          createdAt={task.createdAt} userId={task.userId} canEdit={Boolean(token)}
          onToggle={() => toggle(task)} onRemove={() => remove(task)} />
      )}
    </Card>
  </main>;
}
