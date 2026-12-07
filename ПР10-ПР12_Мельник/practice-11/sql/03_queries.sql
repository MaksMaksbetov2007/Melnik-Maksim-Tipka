-- Q1. Все задачи с названием категории
SELECT t.id, t.title, t.completed, t.priority, c.name AS category_name
FROM public.tasks t JOIN public.categories c ON c.id = t.category_id
ORDER BY t.id;

-- Q2. Невыполненные задачи высокого приоритета в категории 2
SELECT id, title, priority, category_id FROM public.tasks
WHERE completed = false AND priority = 'high' AND category_id = 2
ORDER BY id;

-- Q3. Поиск без учёта регистра
SELECT id, title FROM public.tasks WHERE title ILIKE '%ПРОВЕР%' ORDER BY id;

-- Q4. Число задач в каждой категории
SELECT c.id, c.name, count(t.id) AS task_count
FROM public.categories c LEFT JOIN public.tasks t ON t.category_id = c.id
GROUP BY c.id, c.name ORDER BY c.id;

-- Q5. Выполненные и невыполненные по категориям
SELECT c.id, c.name,
       count(t.id) FILTER (WHERE t.completed)     AS done,
       count(t.id) FILTER (WHERE NOT t.completed) AS active
FROM public.categories c LEFT JOIN public.tasks t ON t.category_id = c.id
GROUP BY c.id, c.name ORDER BY c.id;

-- Q6. Категории с четырьмя и более задачами
SELECT c.id, c.name, count(t.id) AS task_count
FROM public.categories c JOIN public.tasks t ON t.category_id = c.id
GROUP BY c.id, c.name HAVING count(t.id) >= 4 ORDER BY c.id;

-- Q7. Задача 4 с именами полей API
SELECT id, title, completed, priority, category_id AS "categoryId"
FROM public.tasks WHERE id = 4;

-- КР, задание 2: невыполненные задачи высокого приоритета по порядку создания.
-- Колонки created_at в схеме нет: порядок создания задаёт identity-id.
SELECT id, title, completed, priority, category_id
FROM public.tasks
WHERE completed = false AND priority = 'high'
ORDER BY id;
