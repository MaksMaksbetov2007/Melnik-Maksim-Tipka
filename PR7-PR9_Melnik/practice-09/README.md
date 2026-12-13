# ПР9. Сервер на Node.js и Express

- Автор: Мельник Максим Иванович
- Группа: ЭФБО-16-25
- Вариант: 6
- Node.js / npm: проверено на Node.js 22.23.5 / npm 10.9.9 (методичка требует 24.x)

## Запуск

Из папки `practice-09`: `npm ci`, затем `npm start` (http://127.0.0.1:5505/api). Другой порт: `npm start -- 5506`.
Проверки: `npm test`.

## Что реализовано

- `validation.js`: `parsePositiveId` (строка по `/^[1-9]\d*$/` и `Number.isSafeInteger`) и `parseFilters` (неизвестные и повторяющиеся параметры, строгие значения `completed`, `priority`, `categoryId`, обрезка и длина `q`);
- `task-service.js`: `selectTasks` (условия через И, отсутствие фильтра — `null`, поиск через `toLocaleLowerCase('ru-RU')`) и `findTask` (по полю `id`, не по индексу);
- `routes.js`: `/categories`, `/tasks` с `meta.filters`, `/tasks/:id` с 400 и 404, а также 405 с `Allow: GET, HEAD, OPTIONS` для остальных методов.

## Автоматизированные проверки

`npm test`: tests 90, pass 90, fail 0.

## Вариант 6 — фактические HTTP-ответы

| Запрос | Статус | Результат |
|---|---:|---|
| `GET /api/tasks?categoryId=2` | 200 | id 4, 16, 22, 25, 28, 34 |
| `GET /api/tasks?categoryId=999` | 200 | `data: []`, `meta.total: 0` |
| `GET /api/tasks/4` | 200 | задача 4 «Подготовить модель задач» |
| `GET /api/tasks/999` | 404 | `TASK_NOT_FOUND`, `details: { id: 999 }` |
| `GET /api/tasks/4abc` | 400 | `INVALID_ID` |
| `GET /api/tasks?sort=id` | 400 | `INVALID_QUERY` |
| `GET /api/tasks?completed=0` | 400 | `INVALID_QUERY` |
| `DELETE /api/tasks/999` | 405 | `Allow: GET, HEAD, OPTIONS` |

## Вывод

Маршруты, разбор параметров и работа с данными разделены. Пустая выборка возвращается как 200 с пустым массивом, а не как 404. Валидация идентификаторов строже, чем `parseInt`.
