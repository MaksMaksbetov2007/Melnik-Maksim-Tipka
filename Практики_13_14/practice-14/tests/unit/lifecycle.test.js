import assert from 'node:assert/strict';
import test from 'node:test';
import { createShutdown } from '../../src/lifecycle.js';

function setup({ hangServer = false } = {}) {
  const state = { closed: 0, ended: 0, events: [] };
  const server = {
    close(callback) {
      state.closed += 1;
      if (!hangServer) {
        callback();
      }
    },
  };
  const pool = {
    async end() {
      state.ended += 1;
    },
  };
  const logger = {
    info: (event) => state.events.push(event),
    error: (event) => state.events.push(event),
  };
  return { state, server, pool, logger };
}

test('shutdown прекращает приём запросов, закрывает pool и пишет итоговый лог', async () => {
  const { state, server, pool, logger } = setup();
  await createShutdown({ server, pool, logger, timeoutMs: 1000 })('SIGTERM');
  assert.equal(state.closed, 1);
  assert.equal(state.ended, 1);
  assert.deepEqual(state.events, ['shutdown_started', 'shutdown_completed']);
});

test('повторный shutdown возвращает тот же promise и не закрывает ресурсы дважды', async () => {
  const { state, server, pool, logger } = setup();
  const shutdown = createShutdown({ server, pool, logger, timeoutMs: 1000 });
  const first = shutdown('SIGINT');
  const second = shutdown('SIGTERM');
  assert.equal(first, second);
  await first;
  assert.equal(state.closed, 1);
  assert.equal(state.ended, 1);
});

test('shutdown завершается ошибкой после ограниченного таймаута', async () => {
  const { state, server, pool, logger } = setup({ hangServer: true });
  const shutdown = createShutdown({ server, pool, logger, timeoutMs: 20 });
  await assert.rejects(shutdown('SIGTERM'), /таймаут/i);
  assert.ok(state.events.includes('shutdown_failed'));
  assert.equal(state.ended, 0);
});
