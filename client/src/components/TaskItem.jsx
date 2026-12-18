import Badge from './Badge';
import styles from './TaskItem.module.css';

export default function TaskItem({ title, priority, done, createdAt, userId, onToggle, onRemove, canEdit }) {
  return (
    <article className={styles.task + (done ? ' ' + styles.done : '')}>
      <button type="button" aria-label={(done ? 'Mark pending: ' : 'Mark done: ') + title} aria-pressed={done}
        className={styles.toggle + (done ? ' ' + styles.checked : '')}
        onClick={onToggle} disabled={!canEdit}>{done ? '✓' : ''}</button>
      <div>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.meta}>{new Date(createdAt).toLocaleDateString()} · User #{userId}</p>
      </div>
      <Badge priority={priority}>{priority}</Badge>
      <button type="button" className={styles.trash} aria-label={'Delete ' + title} onClick={onRemove} disabled={!canEdit}>Delete</button>
    </article>
  );
}
