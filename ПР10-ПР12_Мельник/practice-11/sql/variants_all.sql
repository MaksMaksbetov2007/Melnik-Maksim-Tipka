-- 1
SELECT t.id, t.title, c.name FROM public.tasks t JOIN public.categories c ON c.id = t.category_id
WHERE c.name = 'Учёба' AND NOT t.completed ORDER BY t.id;
-- 2
SELECT t.id, t.title, c.name FROM public.tasks t JOIN public.categories c ON c.id = t.category_id
WHERE c.name = 'Проект' AND t.completed ORDER BY t.id;
-- 3
SELECT id, title, completed FROM public.tasks WHERE priority = 'high' ORDER BY completed DESC, id;
-- 4
SELECT priority, count(*) FROM public.tasks GROUP BY priority
ORDER BY CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END;
-- 5
SELECT c.name, count(*) FROM public.categories c JOIN public.tasks t ON t.category_id = c.id
WHERE t.completed GROUP BY c.id, c.name HAVING count(*) >= 2 ORDER BY c.id;
-- 6
SELECT t.id, t.title FROM public.tasks t JOIN public.categories c ON c.id = t.category_id
WHERE c.name = 'Проект' AND NOT t.completed AND t.priority <> 'low' ORDER BY t.id;
-- 7
SELECT t.id, t.title, c.name FROM public.tasks t JOIN public.categories c ON c.id = t.category_id
WHERE t.title ILIKE '%API%' ORDER BY t.id;
-- 8
SELECT c.id, c.name,
       COALESCE(round(100.0 * count(t.id) FILTER (WHERE t.completed) / NULLIF(count(t.id), 0), 1), 0.0) AS percent
FROM public.categories c LEFT JOIN public.tasks t ON t.category_id = c.id
GROUP BY c.id, c.name ORDER BY c.id;
