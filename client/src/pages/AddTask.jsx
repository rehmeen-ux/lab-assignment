import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import Card from '../components/Card';
import { taskService } from '../services';
import { addTask } from '../store/tasksSlice';
export default function AddTask() {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [titleError, setTitleError] = useState('');
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  function submit(event) {
    event.preventDefault();
    setError('');
    if (title.trim().length < 3) { setTitleError('Title must contain at least 3 characters.'); return; }
    setTitleError('');
    try {
      const task = taskService.add({ title, priority });
      dispatch(addTask(task));
      navigate('/');
    } catch (err) { setError(err.message); }
  }
  return <main className="wrap form-page">
    <h1>Add a task</h1>
    <p className="subtext">Give your next study goal a clear title and priority.</p>
    <Card>
      <form onSubmit={submit} noValidate>
        <div className="form-field">
          <label htmlFor="title">Title</label>
          <input id="title" autoFocus required minLength={3} placeholder="e.g. Finish React exercises" aria-describedby="title-error" value={title} onChange={event => { setTitle(event.target.value); if (event.target.value.trim().length >= 3) setTitleError(''); }} />
          {titleError && <p id="title-error" className="error" role="alert">{titleError}</p>}
        </div>
        <div className="form-field"><label htmlFor="priority">Priority</label><select id="priority" value={priority} onChange={event => setPriority(event.target.value)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div>
        {error && <p className="alert" role="alert">{error}</p>}
        <div className="form-actions"><button className="btn" type="submit">Add Task</button><Link className="btn btn-secondary" to="/">Cancel</Link></div>
      </form>
    </Card>
  </main>;
}
