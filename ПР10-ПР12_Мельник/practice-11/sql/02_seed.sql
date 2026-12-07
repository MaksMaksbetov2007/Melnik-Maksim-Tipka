INSERT INTO public.categories (id, name) VALUES
    (1, 'Учёба'),
    (2, 'Проект'),
    (3, 'Организация');

INSERT INTO public.tasks (id, title, completed, priority, category_id) VALUES
    (1, 'Прочитать лекцию по HTTP', true, 'medium', 1),
    (4, 'Спроектировать маршруты', false, 'high', 2),
    (7, 'Проверить конспект', false, 'low', 1),
    (10, 'Составить план недели', true, 'medium', 3),
    (13, 'Подготовиться к зачёту', false, 'high', 1),
    (16, 'Проверить ответы API', true, 'high', 2),
    (19, 'Забронировать аудиторию', false, 'medium', 3),
    (22, 'Обновить список участников', true, 'low', 3),
    (25, 'Настроить репозиторий', true, 'high', 2),
    (28, 'Описать контракт API', false, 'medium', 2),
    (31, 'Оформить README', false, 'low', 2),
    (34, 'Подготовить демонстрацию', false, 'high', 2);

SELECT setval(pg_get_serial_sequence('public.categories', 'id'), (SELECT max(id) FROM public.categories), true);
SELECT setval(pg_get_serial_sequence('public.tasks', 'id'), (SELECT max(id) FROM public.tasks), true);
