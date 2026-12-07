import { ApiError } from './errors.js';

export function parseId(raw) {
  const id = Number(raw);
  if (!/^[1-9]\d*$/.test(raw) || !Number.isSafeInteger(id)) {
    throw new ApiError(400, 'INVALID_ID', 'Некорректный id.');
  }
  return id;
}

export function parseFilters(query) {
  const filters = {};
  const details = {};
  const { completed, priority, categoryId, q } = query;
  if (completed !== undefined) {
    if (completed === 'true' || completed === 'false') filters.completed = completed === 'true';
    else details.completed = 'Ожидается true или false.';
  }
  if (priority !== undefined) {
    if (['low', 'medium', 'high'].includes(priority)) filters.priority = priority;
    else details.priority = 'Неизвестный приоритет.';
  }
  if (categoryId !== undefined) {
    if (/^[1-9]\d*$/.test(categoryId)) filters.categoryId = Number(categoryId);
    else details.categoryId = 'Ожидается положительное целое число.';
  }
  if (q !== undefined) {
    if (typeof q !== 'string') details.q = 'Ожидается одна строка.';
    else if (q.trim()) filters.q = q.trim();
  }
  if (Object.keys(details).length) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Параметры не прошли проверку.', details);
  }
  return filters;
}
