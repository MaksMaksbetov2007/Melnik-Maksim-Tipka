import assert from 'node:assert/strict';
import test from 'node:test';
import { ApiError } from '../../src/errors.js';
import { validateTaskInput } from '../../src/task-validation.js';
import { parseFilters, parsePositiveId } from '../../src/validation.js';

const categories = new Set([1, 2, 3]);

test('parsePositiveId принимает диапазон integer PostgreSQL', () => {
  assert.equal(parsePositiveId('1'), 1);
  assert.equal(parsePositiveId('2147483647'), 2147483647);
});

test('parsePositiveId отклоняет неоднозначные и недопустимые значения', () => {
  for (const value of ['0', '-1', '+1', '01', '1.0', ' 1', '2147483648', 'abc']) {
    assert.equal(parsePositiveId(value), null, value);
  }
});

test('parseFilters разбирает полный набор фильтров', () => {
  const params = new URLSearchParams({
    completed: 'false',
    priority: 'high',
    categoryId: '2',
    q: '  ПРОВЕР  ',
  });
  assert.deepEqual(parseFilters(params), {
    completed: false,
    priority: 'high',
    categoryId: 2,
    q: 'ПРОВЕР',
  });
});

test('parseFilters возвращает нейтральные значения без query', () => {
  assert.deepEqual(parseFilters(new URLSearchParams()), {
    completed: null,
    priority: null,
    categoryId: null,
    q: '',
  });
});

test('parseFilters отклоняет неизвестный и повторённый параметр', () => {
  assert.throws(
    () => parseFilters(new URLSearchParams('page=1')),
    (error) => error instanceof ApiError && error.code === 'INVALID_QUERY',
  );
  assert.throws(
    () => parseFilters(new URLSearchParams('q=a&q=b')),
    (error) => error instanceof ApiError && error.code === 'INVALID_QUERY',
  );
});

test('validateTaskInput нормализует POST без изменения исходного объекта', () => {
  const source = { title: '  Новая задача  ', priority: 'medium', categoryId: 2 };
  const result = validateTaskInput(source, { categoryIds: categories });
  assert.deepEqual(result, { title: 'Новая задача', priority: 'medium', categoryId: 2 });
  assert.equal(source.title, '  Новая задача  ');
  assert.notEqual(result, source);
});

test('validateTaskInput сохраняет false при частичном обновлении', () => {
  assert.deepEqual(
    validateTaskInput({ completed: false }, { partial: true, categoryIds: categories }),
    { completed: false },
  );
});

function codeOf(error) {
  return error instanceof ApiError && error.code === 'VALIDATION_ERROR';
}

test('validateTaskInput отклоняет не-объект, массив и null', () => {
  for (const value of [null, [], 42, 'строка', true]) {
    assert.throws(() => validateTaskInput(value, { categoryIds: categories }), codeOf);
  }
});

test('validateTaskInput сообщает обязательные и неизвестные поля POST', () => {
  assert.throws(
    () => validateTaskInput({ id: 5, extra: 1 }, { categoryIds: categories }),
    (error) =>
      codeOf(error) &&
      Object.hasOwn(error.details, 'title') &&
      Object.hasOwn(error.details, 'priority') &&
      Object.hasOwn(error.details, 'categoryId') &&
      Object.hasOwn(error.details, 'id') &&
      Object.hasOwn(error.details, 'extra'),
  );
});

test('validateTaskInput отклоняет пустой PATCH и несуществующую категорию', () => {
  assert.throws(
    () => validateTaskInput({}, { partial: true, categoryIds: categories }),
    (error) => codeOf(error) && Object.hasOwn(error.details, 'body'),
  );
  assert.throws(
    () => validateTaskInput({ categoryId: 999 }, { partial: true, categoryIds: categories }),
    (error) => codeOf(error) && error.details.categoryId === 'Категория не найдена.',
  );
});

test('validateTaskInput проверяет границы title, priority и тип completed', () => {
  const ok = { title: 'я'.repeat(100), priority: 'low', categoryId: 1 };
  assert.equal(validateTaskInput(ok, { categoryIds: categories }).title.length, 100);

  const bad = [
    [{ ...ok, title: '   ' }, 'title'],
    [{ ...ok, title: 'я'.repeat(101) }, 'title'],
    [{ ...ok, title: 5 }, 'title'],
    [{ ...ok, priority: 'urgent' }, 'priority'],
    [{ ...ok, categoryId: '1' }, 'categoryId'],
  ];
  for (const [value, field] of bad) {
    assert.throws(
      () => validateTaskInput(value, { categoryIds: categories }),
      (error) => codeOf(error) && Object.hasOwn(error.details, field),
      field,
    );
  }
  assert.throws(
    () => validateTaskInput({ completed: 'false' }, { partial: true, categoryIds: categories }),
    (error) => codeOf(error) && Object.hasOwn(error.details, 'completed'),
  );
});
