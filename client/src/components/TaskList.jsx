import { useEffect, useMemo, useRef, useState } from 'react';
import { getTasks } from '../services';
import useAsync from '../hooks/useAsync';
import Card from './Card';
import TaskItem from './TaskItem';
export default function TaskList() {
  const { data, loading, error } = useAsync(getTasks);
  const tasks = data || [];
  const [search, setSearch] = useState('');
  const searchRef = useRef(null);
  useEffect(() => { searchRef.current?.focus(); }, []);
  const filtered = useMemo(() => tasks.filter(task => task.title.toLowerCase().includes(search.toLowerCase())), [tasks, search]);
  const doneCount = useMemo(() => tasks.filter(task => task.done).length, [tasks]);
  return <Card><h2>All tasks ({doneCount} done)</h2><input ref={searchRef} value={search} onChange={event => setSearch(event.target.value)} aria-label="Search tasks"/>{loading && <p>Loading…</p>}{error && <p role="alert">{error.message}</p>}{filtered.map(task => <TaskItem key={task.id} {...task} />)}</Card>;
}
