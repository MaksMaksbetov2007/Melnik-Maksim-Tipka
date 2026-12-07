import { describe, test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { createPool } from '../src/db.js';
import { createPostgresStore } from '../src/store.js';

const url = process.env.DATABASE_URL;

describe('PostgreSQL store', { skip: !url && 'нет DATABASE_URL' }, () => {
  const pool = url && createPool(url);
  const store = url && createPostgresStore(pool);

  beforeEach(() => store.reset());
  after(async () => {
    await store.reset();
    await pool.end();
  });

  test('созданная и изменённая задача читается из базы', async () => {
    const created = await store.createTask({ title: 'Проверить PostgreSQL', priority: 'high', categoryId: 2 });
    assert.ok(created.id > 34);
    await store.updateTask(created.id, { completed: true });

    // Новый пул = новое соединение: данные берутся из БД, а не из памяти
    const secondPool = createPool(url);
    const saved = await createPostgresStore(secondPool).getTask(created.id);
    await secondPool.end();
    assert.deepEqual(saved, { ...created, completed: true });
  });

  test('удаление и фильтры', async () => {
    assert.equal(await store.deleteTask(4), true);
    assert.equal(await store.getTask(4), null);
    const rows = await store.listTasks({ completed: false, priority: 'high' });
    assert.deepEqual(rows.map((t) => t.id), [13, 34]);
  });

  test('q ищет % и _ буквально', async () => {
    assert.deepEqual(await store.listTasks({ q: '%_' }), []);
  });

  test('внешний ключ отклоняет неизвестную категорию', async () => {
    await assert.rejects(store.createTask({ title: 'x', priority: 'low', categoryId: 999 }), { code: '23503' });
  });
});
