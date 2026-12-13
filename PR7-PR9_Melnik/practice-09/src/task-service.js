const LOCALE = 'ru-RU';

// Все фильтры объединяются через И. Исходный массив не изменяется.
export function selectTasks(tasks, filters) {
  const completed = filters?.completed ?? null;
  const priority = filters?.priority ?? null;
  const categoryId = filters?.categoryId ?? null;
  const needle = String(filters?.q ?? '').trim().toLocaleLowerCase(LOCALE);

  return tasks.filter(task => {
    // Сравнение с null, а не `if (completed)`: иначе значение false пропускается.
    if (completed !== null && task.completed !== completed) return false;
    if (priority !== null && task.priority !== priority) return false;
    if (categoryId !== null && task.categoryId !== categoryId) return false;
    if (needle !== '' && !task.title.toLocaleLowerCase(LOCALE).includes(needle)) return false;
    return true;
  });
}

// Поиск по полю id, не по индексу. Возвращает задачу или null.
export function findTask(tasks, id) {
  return tasks.find(task => task.id === id) ?? null;
}
