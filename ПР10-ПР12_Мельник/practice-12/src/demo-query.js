// КР, задание 3: вывод сгенерированного SQL
import { buildListTasksQuery } from './query-builders.js';

for (const filters of [{ completed: false }, { completed: false, priority: 'high', categoryId: 2 }]) {
  const { text, values } = buildListTasksQuery(filters);
  console.log('[query] фильтр:', JSON.stringify(filters));
  console.log('[query] SQL:   ', text);
  console.log('[query] values:', JSON.stringify(values), '\n');
}
