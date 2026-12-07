import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildListTasksQuery, buildUpdateTaskQuery } from '../src/query-builders.js';

test('без фильтров нет WHERE', () => {
  const { text, values } = buildListTasksQuery({});
  assert.doesNotMatch(text, /WHERE/);
  assert.deepEqual(values, []);
});

test('четыре фильтра идут по порядку, q экранируется', () => {
  const { text, values } = buildListTasksQuery({ q: '50%_', categoryId: 2, priority: 'high', completed: false });
  assert.match(text, /completed = \$1 AND priority = \$2 AND category_id = \$3 AND title ILIKE \$4/);
  assert.deepEqual(values, [false, 'high', 2, '%50\\%\\_%']);
});

test('UPDATE сохраняет false и ставит id последним', () => {
  const { text, values } = buildUpdateTaskQuery(4, { categoryId: 1, completed: false });
  assert.match(text, /SET completed = \$1, category_id = \$2 WHERE id = \$3/);
  assert.deepEqual(values, [false, 1, 4]);
});

test('пустые и неизвестные изменения отклоняются', () => {
  assert.throws(() => buildUpdateTaskQuery(4, {}));
  assert.throws(() => buildUpdateTaskQuery(4, { id: 5 }));
});
