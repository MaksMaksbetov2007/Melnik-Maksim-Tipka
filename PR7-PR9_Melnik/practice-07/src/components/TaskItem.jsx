const PRIORITY_LABELS = { low: 'Низкий', medium: 'Средний', high: 'Высокий' };

export default function TaskItem({ task, categoryName, onToggle, onEdit, onDelete }) {
  return (
    <li className={task.completed ? 'task is-done' : 'task'}>
      <div className="task-head">
        <strong>{task.title}</strong>
        <span className="task-meta">
          {task.completed ? 'Выполнена' : 'В работе'} · {PRIORITY_LABELS[task.priority] ?? task.priority} · {categoryName}
        </span>
      </div>
      <div className="actions">
        <button type="button" onClick={() => onToggle(task.id)}>
          {task.completed ? 'Вернуть в работу' : 'Завершить'}
        </button>
        <button type="button" onClick={() => onEdit(task.id)}>Редактировать</button>
        <button type="button" onClick={() => onDelete(task.id)}>Удалить</button>
      </div>
    </li>
  );
}
