export const categories = [
  { id: 1, name: 'Учёба' },
  { id: 2, name: 'Проект' },
  { id: 3, name: 'Организация' },
];

const task = (id, title, completed, priority, categoryId) => ({ id, title, completed, priority, categoryId });

export const tasks = [
  task(1, 'Прочитать лекцию по HTTP', true, 'medium', 1),
  task(4, 'Спроектировать маршруты', false, 'high', 2),
  task(7, 'Проверить конспект', false, 'low', 1),
  task(10, 'Составить план недели', true, 'medium', 3),
  task(13, 'Подготовиться к зачёту', false, 'high', 1),
  task(16, 'Проверить ответы API', true, 'high', 2),
  task(19, 'Забронировать аудиторию', false, 'medium', 3),
  task(22, 'Обновить список участников', true, 'low', 3),
  task(25, 'Настроить репозиторий', true, 'high', 2),
  task(28, 'Описать контракт API', false, 'medium', 2),
  task(31, 'Оформить README', false, 'low', 2),
  task(34, 'Подготовить демонстрацию', false, 'high', 2),
];
