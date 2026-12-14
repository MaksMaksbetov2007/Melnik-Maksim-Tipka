import assert from 'node:assert/strict';
import test from 'node:test';
import express from 'express';
import { createLogger, requestLogger } from '../../src/logger.js';
import { request, startServer } from '../support/http.js';

const fixedClock = () => new Date('2026-12-13T12:00:00.000Z');

function collector() {
  const lines = [];
  return { lines, output: (line) => lines.push(line) };
}

test('logger пишет одну JSON-запись с обязательными полями', () => {
  const { lines, output } = collector();
  createLogger({ level: 'info', output, clock: fixedClock }).info('test_event', { value: 5 });
  assert.equal(lines.length, 1);
  assert.ok(lines[0].endsWith('\n'));
  assert.deepEqual(JSON.parse(lines[0]), {
    timestamp: '2026-12-13T12:00:00.000Z',
    level: 'info',
    event: 'test_event',
    value: 5,
  });
});

test('logger отбрасывает события ниже настроенного уровня', () => {
  const { lines, output } = collector();
  const logger = createLogger({ level: 'warn', output, clock: fixedClock });
  logger.debug('a');
  logger.info('b');
  logger.warn('c');
  logger.error('d');
  assert.deepEqual(
    lines.map((line) => JSON.parse(line).event),
    ['c', 'd'],
  );
  assert.throws(() => createLogger({ level: 'trace' }), /уровень/i);
});

test('logger скрывает password, authorization, cookie и connectionString', () => {
  const { lines, output } = collector();
  createLogger({ output, clock: fixedClock }).info('secrets', {
    Password: 'p1',
    connectionString: 'postgresql://user:p2@host/db',
    nested: { Authorization: 'Bearer p3', list: [{ COOKIE: 'p4' }] },
    safe: 'видно',
  });
  const entry = JSON.parse(lines[0]);
  assert.equal(entry.Password, '[REDACTED]');
  assert.equal(entry.connectionString, '[REDACTED]');
  assert.equal(entry.nested.Authorization, '[REDACTED]');
  assert.equal(entry.nested.list[0].COOKIE, '[REDACTED]');
  assert.equal(entry.safe, 'видно');
  assert.doesNotMatch(lines[0], /p1|p2|p3|p4/);
});

test('requestLogger возвращает X-Request-Id и фиксирует метод, путь, статус и durationMs', async () => {
  const { lines, output } = collector();
  const logger = createLogger({ output, clock: fixedClock });
  const times = [100, 112.5];
  const app = express();
  app.use(requestLogger({ logger, createRequestId: () => 'req-1', clock: () => times.shift() }));
  app.get('/ping', (req, res) => res.json({ ok: true }));

  const server = await startServer(app);
  try {
    const { response } = await request(server.origin, '/ping?password=secret');
    assert.equal(response.headers.get('x-request-id'), 'req-1');
  } finally {
    await server.close();
  }
  assert.equal(lines.length, 1);
  const entry = JSON.parse(lines[0]);
  assert.equal(entry.event, 'http_request');
  assert.equal(entry.requestId, 'req-1');
  assert.equal(entry.method, 'GET');
  assert.equal(entry.path, '/ping');
  assert.equal(entry.status, 200);
  assert.equal(entry.durationMs, 12.5);
  assert.doesNotMatch(lines[0], /secret/);
});
