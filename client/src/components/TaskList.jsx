import { useEffect, useState } from 'react';
import { getTasks } from '../services';
import Card from './Card';
import TaskItem from './TaskItem';
export default function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    getTasks().then(setTasks).catch(err => setError(err.message));
  }, []);
  return <Card><h2>All tasks</h2>{error && <p role="alert">{error}</p>}{tasks.map(task => <TaskItem key={task.id} {...task} />)}</Card>;
}
