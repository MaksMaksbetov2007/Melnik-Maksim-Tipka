export const TASK_COLUMNS = 'id, title, completed, priority, category_id AS "categoryId"';

export const escapeLikePattern = (value) => value.replace(/[\\%_]/g, '\\$&');

export function buildListTasksQuery(filters = {}) {
  const conditions = [];
  const values = [];
  const add = (value, condition) => {
    values.push(value);
    conditions.push(condition(`$${values.length}`));
  };

  if (filters.completed !== undefined) add(filters.completed, (p) => `completed = ${p}`);
  if (filters.priority !== undefined) add(filters.priority, (p) => `priority = ${p}`);
  if (filters.categoryId !== undefined) add(filters.categoryId, (p) => `category_id = ${p}`);
  if (filters.q) add(`%${escapeLikePattern(filters.q)}%`, (p) => `title ILIKE ${p} ESCAPE '\\'`);

  const where = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '';
  return { text: `SELECT ${TASK_COLUMNS} FROM public.tasks${where} ORDER BY id`, values };
}

const UPDATE_COLUMNS = [
  ['title', 'title'],
  ['completed', 'completed'],
  ['priority', 'priority'],
  ['categoryId', 'category_id'],
];

export function buildUpdateTaskQuery(id, changes) {
  const allowed = UPDATE_COLUMNS.map(([field]) => field);
  const keys = Object.keys(changes);
  if (!keys.length || keys.some((key) => !allowed.includes(key))) {
    throw new Error('Недопустимый набор изменений.');
  }
  const set = [];
  const values = [];
  for (const [field, column] of UPDATE_COLUMNS) {
    if (!Object.hasOwn(changes, field)) continue;
    values.push(changes[field]);
    set.push(`${column} = $${values.length}`);
  }
  values.push(id);
  return {
    text: `UPDATE public.tasks SET ${set.join(', ')} WHERE id = $${values.length} RETURNING ${TASK_COLUMNS}`,
    values,
  };
}
