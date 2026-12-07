import { ApiError } from './errors.js';

const fail = (details) => {
  throw new ApiError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку.', details);
};

export function validateTaskInput(value, { partial = false, categoryIds }) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    fail({ body: 'Ожидается JSON-объект.' });
  }
  const allowed = ['title', 'priority', 'categoryId', ...(partial ? ['completed'] : [])];
  const details = Object.create(null);
  const result = {};

  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) details[key] = 'Поле не разрешено.';
  }
  if (partial && Object.keys(value).length === 0) details.body = 'Нет изменений.';

  const has = (key) => Object.hasOwn(value, key);

  if (has('title')) {
    const title = typeof value.title === 'string' ? value.title.trim() : '';
    if (title.length >= 1 && title.length <= 100) result.title = title;
    else details.title = 'Название: от 1 до 100 символов.';
  } else if (!partial) details.title = 'Название обязательно.';

  if (has('priority')) {
    if (['low', 'medium', 'high'].includes(value.priority)) result.priority = value.priority;
    else details.priority = 'Допустимо low, medium, high.';
  } else if (!partial) details.priority = 'Приоритет обязателен.';

  if (has('categoryId')) {
    if (Number.isSafeInteger(value.categoryId) && categoryIds.has(value.categoryId)) {
      result.categoryId = value.categoryId;
    } else details.categoryId = 'Неизвестная категория.';
  } else if (!partial) details.categoryId = 'Категория обязательна.';

  if (partial && has('completed')) {
    if (typeof value.completed === 'boolean') result.completed = value.completed;
    else details.completed = 'Ожидается true или false.';
  }

  if (Object.keys(details).length) fail(details);
  return result;
}
