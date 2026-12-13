// Чистые функции: без React, DOM, сети, случайных значений и изменения аргументов.
const PRIORITIES = ['low', 'medium', 'high'];
const TITLE_MAX = 100;

export function validateTaskDraft(draft, categories) {
  const errors = {};
  const source = draft !== null && typeof draft === 'object' ? draft : {};

  let title = '';
  if (typeof source.title !== 'string') {
    errors.title = 'Название должно быть строкой.';
  } else {
    title = source.title.trim();
    if (title.length < 1 || title.length > TITLE_MAX) {
      errors.title = 'Название должно содержать от 1 до 100 символов.';
    }
  }

  if (!PRIORITIES.includes(source.priority)) {
    errors.priority = 'Выберите приоритет: низкий, средний или высокий.';
  }

  // Number('2x') даёт NaN, Number('') даёт 0: пустую строку проверяем отдельно.
  const raw = source.categoryId;
  const categoryId = typeof raw === 'string' ? (raw.trim() === '' ? NaN : Number(raw)) : raw;
  const list = Array.isArray(categories) ? categories : [];
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    errors.categoryId = 'Выберите категорию.';
  } else if (!list.some(item => item.id === categoryId)) {
    errors.categoryId = 'Выберите существующую категорию.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, value: null, errors };
  }
  return { valid: true, value: { title, priority: source.priority, categoryId }, errors: {} };
}

export function selectTasks(tasks, filters) {
  const q = String(filters?.q ?? '').trim().toLowerCase();
  const completed = filters?.completed ?? '';
  const priority = filters?.priority ?? '';
  const categoryId = filters?.categoryId ?? '';
  return tasks.filter(task => {
    if (q !== '' && !task.title.toLowerCase().includes(q)) return false;
    // Boolean('false') === true, поэтому сравниваем со строками явно.
    if (completed === 'true' && task.completed !== true) return false;
    if (completed === 'false' && task.completed !== false) return false;
    if (priority !== '' && task.priority !== priority) return false;
    if (categoryId !== '' && String(task.categoryId) !== String(categoryId)) return false;
    return true;
  });
}

export function getTaskStats(tasks) {
  const completed = tasks.filter(task => task.completed).length;
  return { total: tasks.length, completed, active: tasks.length - completed };
}

export function addTask(tasks, value, id) {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('id должен быть положительным целым числом');
  }
  if (tasks.some(task => task.id === id)) {
    throw new Error(`id ${id} уже занят`);
  }
  return [...tasks, { id, title: value.title, priority: value.priority, categoryId: value.categoryId, completed: false }];
}

export function updateTask(tasks, id, value) {
  if (!tasks.some(task => task.id === id)) return tasks;
  return tasks.map(task => task.id === id
    ? { ...task, title: value.title, priority: value.priority, categoryId: value.categoryId }
    : task);
}

export function toggleTask(tasks, id) {
  if (!tasks.some(task => task.id === id)) return tasks;
  return tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
}

export function removeTask(tasks, id) {
  if (!tasks.some(task => task.id === id)) return tasks;
  return tasks.filter(task => task.id !== id);
}
