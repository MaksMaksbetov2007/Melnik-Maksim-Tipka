import { useState } from 'react';
import { validateTaskDraft } from '../domain/task-service.js';

function createDraft(categories, task) {
  if (task) {
    return { title: task.title, priority: task.priority, categoryId: String(task.categoryId) };
  }
  return { title: '', priority: 'medium', categoryId: String(categories[0]?.id ?? '') };
}

export default function TaskForm({ categories, initialTask = null, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => createDraft(categories, initialTask));
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState('');
  const isEditing = initialTask !== null;

  function change(name, value) {
    setDraft(previous => ({ ...previous, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSaveError('');
    const result = validateTaskDraft(draft, categories);
    setErrors(result.errors);
    if (!result.valid) return;
    const saved = onSave(result.value);
    if (saved) {
      // После успешного создания форма очищается; при редактировании App сменит key.
      if (!isEditing) setDraft(createDraft(categories, null));
      setErrors({});
    } else {
      setSaveError('Не удалось сохранить задачу. Введённые данные сохранены.');
    }
  }

  const describe = name => (errors[name] ? `${name}-error` : undefined);

  return (
    <section aria-label="Форма задачи">
      <h2>{isEditing ? 'Редактирование задачи' : 'Новая задача'}</h2>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="task-title">Название</label>
        <input
          id="task-title"
          value={draft.title}
          onChange={event => change('title', event.target.value)}
          aria-invalid={errors.title ? 'true' : 'false'}
          aria-describedby={describe('title')}
        />
        {errors.title && <p id="title-error" className="error">{errors.title}</p>}

        <label htmlFor="task-priority">Приоритет</label>
        <select
          id="task-priority"
          value={draft.priority}
          onChange={event => change('priority', event.target.value)}
          aria-invalid={errors.priority ? 'true' : 'false'}
          aria-describedby={describe('priority')}
        >
          <option value="low">Низкий</option>
          <option value="medium">Средний</option>
          <option value="high">Высокий</option>
        </select>
        {errors.priority && <p id="priority-error" className="error">{errors.priority}</p>}

        <label htmlFor="task-category">Категория</label>
        <select
          id="task-category"
          value={draft.categoryId}
          onChange={event => change('categoryId', event.target.value)}
          aria-invalid={errors.categoryId ? 'true' : 'false'}
          aria-describedby={describe('categoryId')}
        >
          {categories.map(category => (
            <option key={category.id} value={String(category.id)}>{category.name}</option>
          ))}
        </select>
        {errors.categoryId && <p id="categoryId-error" className="error">{errors.categoryId}</p>}

        {saveError && <p role="alert">{saveError}</p>}

        <div className="actions">
          <button type="submit">{isEditing ? 'Сохранить' : 'Добавить'}</button>
          {isEditing && <button type="button" onClick={onCancel}>Отмена</button>}
        </div>
      </form>
    </section>
  );
}
