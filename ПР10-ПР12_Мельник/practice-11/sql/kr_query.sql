-- КР, задание 2: невыполненные задачи высокого приоритета по порядку создания.
-- Колонки created_at в схеме нет: порядок создания задаёт identity-id.
SELECT id, title, completed, priority, category_id
FROM public.tasks
WHERE completed = false AND priority = 'high'
ORDER BY id;
