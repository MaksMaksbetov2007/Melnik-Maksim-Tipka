import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/app.js';
import { createPool } from '../../src/db.js';
import { createPostgresStore } from '../../src/store.js';
import { request, startServer } from '../support/http.js';

const json = (value, method = 'POST') => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(value),
});

test('HTTP-запросы меняют строки в таблице tasks', async () => {
  const connectionString = process.env.DATABASE_URL?.trim();
  assert.ok(connectionString, 'Для test:db требуется локальный DATABASE_URL.');

  const pool = createPool(connectionString);
  const store = createPostgresStore(pool);
  await store.reset();
  const server = await startServer(createApp({ store }));
  try {
    // POST: запрос по HTTP, затем проверка самой таблицы
    const created = await request(
      server.origin,
      '/api/tasks',
      json({ title: 'Сквозная проверка', priority: 'high', categoryId: 2 }),
    );
    assert.equal(created.response.status, 201);
    const id = created.body.data.id;

    let row = await pool.query('SELECT title, completed FROM public.tasks WHERE id = $1', [id]);
    assert.equal(row.rowCount, 1);
    assert.equal(row.rows[0].title, 'Сквозная проверка');
    assert.equal(row.rows[0].completed, false);

    // PATCH: значение completed меняется в базе
    await request(server.origin, `/api/tasks/${id}`, json({ completed: true }, 'PATCH'));
    row = await pool.query('SELECT completed FROM public.tasks WHERE id = $1', [id]);
    assert.equal(row.rows[0].completed, true);

    // DELETE: строка исчезает
    const deleted = await request(server.origin, `/api/tasks/${id}`, { method: 'DELETE' });
    assert.equal(deleted.response.status, 204);
    row = await pool.query('SELECT 1 FROM public.tasks WHERE id = $1', [id]);
    assert.equal(row.rowCount, 0);
  } finally {
    await server.close();
    try {
      await store.reset();
    } finally {
      await pool.end();
    }
  }
});

test('ошибка во второй вставке откатывает всю транзакцию', async () => {
  const connectionString = process.env.DATABASE_URL?.trim();
  assert.ok(connectionString, 'Для test:db требуется локальный DATABASE_URL.');

  const pool = createPool(connectionString);
  const store = createPostgresStore(pool);
  await store.reset();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      "INSERT INTO public.tasks (title, priority, category_id) VALUES ('Первая часть', 'low', 1)",
    );
    await assert.rejects(
      client.query(
        "INSERT INTO public.tasks (title, priority, category_id) VALUES ('Вторая часть', 'urgent', 1)",
      ),
      (error) => error.code === '23514',
    );
    await client.query('ROLLBACK');
  } finally {
    client.release();
  }
  try {
    const rows = await pool.query("SELECT 1 FROM public.tasks WHERE title = 'Первая часть'");
    assert.equal(rows.rowCount, 0);
    assert.equal((await store.listTasks()).length, 12);
  } finally {
    try {
      await store.reset();
    } finally {
      await pool.end();
    }
  }
});
