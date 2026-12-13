import { ApiError } from './errors.js';

const ALLOWED = ['completed', 'priority', 'categoryId', 'q'];
const PRIORITIES = ['low', 'medium', 'high'];
const Q_MAX = 100;

function invalid(message) {
  return new ApiError(400, 'INVALID_QUERY', message);
}

// raw: строка; результат: безопасное положительное целое либо null.
export function parsePositiveId(raw) {
  // parseInt('4abc') дал бы 4, поэтому сначала проверяется вся строка.
  if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

// URLSearchParams -> { completed: boolean|null, priority: string|null,
// categoryId: number|null, q: string }. Ошибка: ApiError(400, 'INVALID_QUERY', ...).
export function parseFilters(searchParams) {
  // 1–2. Имена и повторения.
  for (const name of searchParams.keys()) {
    if (!ALLOWED.includes(name)) {
      throw invalid(`Неизвестный параметр запроса: ${name}.`);
    }
    if (searchParams.getAll(name).length > 1) {
      throw invalid(`Параметр ${name} указан более одного раза.`);
    }
  }

  // 3. Значения. Отсутствие параметра даёт null, а пустое значение — ошибку.
  const filters = { completed: null, priority: null, categoryId: null, q: '' };

  if (searchParams.has('completed')) {
    const raw = searchParams.get('completed');
    if (raw !== 'true' && raw !== 'false') {
      throw invalid('Параметр completed принимает только значения true и false.');
    }
    filters.completed = raw === 'true';
  }

  if (searchParams.has('priority')) {
    const raw = searchParams.get('priority');
    if (!PRIORITIES.includes(raw)) {
      throw invalid('Параметр priority принимает значения low, medium или high.');
    }
    filters.priority = raw;
  }

  if (searchParams.has('categoryId')) {
    const id = parsePositiveId(searchParams.get('categoryId'));
    if (id === null) {
      throw invalid('Параметр categoryId должен быть положительным целым числом.');
    }
    filters.categoryId = id;
  }

  if (searchParams.has('q')) {
    const q = searchParams.get('q').trim();
    if (q.length > Q_MAX) {
      throw invalid('Параметр q не должен быть длиннее 100 символов.');
    }
    filters.q = q;
  }

  // 4. Новый объект со всеми четырьмя полями.
  return filters;
}
