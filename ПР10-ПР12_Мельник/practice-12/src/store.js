import { TASK_COLUMNS, buildListTasksQuery, buildUpdateTaskQuery } from './query-builders.js';
import { categories, tasks } from './seed-data.js';

export function createPostgresStore(pool) {
  const first = async (text, values) => (await pool.query(text, values)).rows[0] ?? null;

  return {
    async ping() {
      await pool.query('SELECT 1 AS ok');
    },
    async listCategories() {
      return (await pool.query('SELECT id, name FROM public.categories ORDER BY id')).rows;
    },
    async listTasks(filters) {
      const { text, values } = buildListTasksQuery(filters);
      return (await pool.query(text, values)).rows;
    },
    getTask(id) {
      return first(`SELECT ${TASK_COLUMNS} FROM public.tasks WHERE id = $1`, [id]);
    },
    createTask({ title, priority, categoryId }) {
      return first(
        `INSERT INTO public.tasks (title, priority, category_id) VALUES ($1, $2, $3) RETURNING ${TASK_COLUMNS}`,
        [title, priority, categoryId],
      );
    },
    async updateTask(id, changes) {
      const { text, values } = buildUpdateTaskQuery(id, changes);
      return first(text, values);
    },
    async deleteTask(id) {
      const result = await pool.query('DELETE FROM public.tasks WHERE id = $1', [id]);
      return result.rowCount === 1;
    },
    async reset() {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query('DELETE FROM public.tasks');
        await client.query('DELETE FROM public.categories');
        for (const c of categories) {
          await client.query('INSERT INTO public.categories (id, name) VALUES ($1, $2)', [c.id, c.name]);
        }
        for (const t of tasks) {
          await client.query(
            'INSERT INTO public.tasks (id, title, completed, priority, category_id) VALUES ($1, $2, $3, $4, $5)',
            [t.id, t.title, t.completed, t.priority, t.categoryId],
          );
        }
        for (const table of ['categories', 'tasks']) {
          await client.query(
            `SELECT setval(pg_get_serial_sequence('public.${table}', 'id'), (SELECT max(id) FROM public.${table}), true)`,
          );
        }
        await client.query('COMMIT');
        return tasks.length;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },
  };
}
