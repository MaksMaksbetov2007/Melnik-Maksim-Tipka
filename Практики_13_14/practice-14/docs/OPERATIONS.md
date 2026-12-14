# Эксплуатационная памятка

## Запуск

Локально: скопировать `.env.example` в `.env`, задать пароль, затем `npm ci`, `npm run db:prepare` и `npm start`.

В контейнерах: `docker compose up --build -d`, затем `docker compose ps`. Сначала стартует PostgreSQL, API ждёт его healthcheck.

## Проверка состояния

- `curl http://127.0.0.1:5505/health/live` — процесс жив;
- `curl http://127.0.0.1:5505/health/ready` — доступна база;
- `npm run smoke` — короткая проверка всех основных адресов;
- `docker compose logs --tail=50 api` — последние JSON-логи.

## Остановка

Ctrl+C (SIGINT) или `docker compose stop`, `docker compose down` (SIGTERM). Данные базы при этом сохраняются в volume.

## Резервирование и восстановление

Резервная копия учебной базы:

```bash
docker compose exec db pg_dump -U tip_app tip_tasks > backup.sql
```

Восстановление в работающую пустую базу:

```bash
docker compose exec -T db psql -U tip_app -d tip_tasks < backup.sql
```

Файл `backup.sql` содержит данные базы и в Git не добавляется.

## Диагностика

| Симптом                         | Проверка                                          | Безопасное действие                                               |
| ------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------- |
| `/health/ready` отвечает 503    | `docker compose ps`, логи сервиса `db`            | Дождаться healthy у `db` или запустить `docker compose start db`. |
| API не запускается, порт занят  | `docker compose logs api`, событие `server_error` | Освободить порт 5505 или задать другой `API_PORT`.                |
| Ошибка `Не задан DATABASE_URL`  | Проверить `.env` рядом с `compose.yaml`           | Создать `.env` по образцу `.env.example`.                         |
| Запрос вернул 500               | Найти запись по `X-Request-Id` в логах            | Передать id разработчику, не публиковать логи с данными.          |
| Контейнер `api` перезапускается | `docker compose logs --tail=50 api`               | Исправить конфигурацию и выполнить `docker compose up -d`.        |

## Известные ограничения

Одна машина, одна база. Команда `docker compose down -v` удаляет данные базы, поэтому в обычную диагностику не входит и выполняется только осознанно.
