-- Вариант 1: невыполненные задачи категории «Учёба». Ожидаются id 7, 13.
SELECT t.id, t.title, c.name AS category_name
FROM public.tasks t JOIN public.categories c ON c.id = t.category_id
WHERE c.name = 'Учёба' AND NOT t.completed
ORDER BY t.id;
