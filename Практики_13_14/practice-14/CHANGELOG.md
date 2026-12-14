# История изменений

## 1.0.0

### Добавлено

- Проверки состояния: `GET /health/live` (процесс жив, без обращения к БД) и `GET /health/ready` (готовность с проверкой PostgreSQL).
- Структурированные JSON-логи с уровнями, `X-Request-Id` в каждом ответе и скрытием секретных полей.
- Корректное завершение по SIGINT и SIGTERM с ограничением по времени.
- Запуск API и PostgreSQL через Docker Compose и production-образ без devDependencies.
- Конфигурация `API_HOST`, `NODE_ENV`, `LOG_LEVEL`, `RELEASE_VERSION` с проверкой значений.
- Маршрут `GET /health/version` (индивидуальный вариант 2).
- Workflow GitHub Actions с PostgreSQL, проверками качества и сборкой образа.

### Изменено

- `GET /api/health` дополнительно показывает аптайм и использование памяти.
- В production запрещён запуск с `ENABLE_DEBUG_RESET=true`.
- Приложение слушает адрес из `API_HOST`, а не только `127.0.0.1`.

### Исправлено

- Smoke-проверка обращалась к `/api/tasks?limit=1`, но API не знает параметр `limit` и отвечал `400`; теперь используется допустимый фильтр `completed=false`.
