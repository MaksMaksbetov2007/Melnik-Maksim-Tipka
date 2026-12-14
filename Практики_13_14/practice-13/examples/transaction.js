import { createPool } from '../src/db.js';

const pool = createPool(process.env.DATABASE_URL);

async function countTasks() {
  const result = await pool.query('SELECT count(*)::int AS total FROM public.tasks');
  return result.rows[0].total;
}

console.log('Задач до транзакции:', await countTasks());

// Одно соединение на всю транзакцию
const client = await pool.connect();
try {
  await client.query('BEGIN');
  console.log('BEGIN');

  const first = await client.query(
    "INSERT INTO public.tasks (title, priority, category_id) VALUES ('Первая часть', 'high', 2) RETURNING id",
  );
  console.log('Часть 1: INSERT выполнен, id =', first.rows[0].id);

  // Приоритет urgent нарушает CHECK, поэтому здесь будет ошибка
  await client.query(
    "INSERT INTO public.tasks (title, priority, category_id) VALUES ('Вторая часть', 'urgent', 2)",
  );
  await client.query('COMMIT');
  console.log('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  console.log('Часть 2: ошибка:', error.message);
  console.log('ROLLBACK');
} finally {
  client.release();
}

console.log('Задач после транзакции:', await countTasks());
const found = await pool.query("SELECT id FROM public.tasks WHERE title = 'Первая часть'");
console.log('Строк «Первая часть» в таблице:', found.rowCount);
await pool.end();
