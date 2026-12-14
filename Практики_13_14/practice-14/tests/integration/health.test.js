import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/app.js';
import { createFakeStore } from '../support/fake-store.js';
import { request, startServer } from '../support/http.js';

async function withApi(options, run) {
  const running = await startServer(createApp(options));
  try {
    await run(running.origin);
  } finally {
    await running.close();
  }
}

// Хранилище, которое падает при любом обращении к нему
function forbiddenStore() {
  return new Proxy(
    {},
    {
      get(target, name) {
        throw new Error(`Обращение к store.${String(name)}`);
      },
    },
  );
}

test('GET /health/live отвечает 200 без обращения к PostgreSQL', async () => {
  await withApi({ store: forbiddenStore() }, async (origin) => {
    const { response, body } = await request(origin, '/health/live');
    assert.equal(response.status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(typeof body.uptimeSeconds, 'number');
    assert.equal(typeof body.memory.rssMb, 'number');
  });
});

test('GET /health/ready отвечает 200 и сообщает версию при доступной базе', async () => {
  await withApi({ store: createFakeStore(), releaseVersion: '1.0.0' }, async (origin) => {
    const { response, body } = await request(origin, '/health/ready');
    assert.equal(response.status, 200);
    assert.deepEqual(body, { status: 'ready', version: '1.0.0' });
  });
});

test('GET /health/ready отвечает 503 без внутренних деталей при отказе базы', async () => {
  const store = createFakeStore();
  store.ping = async () => {
    throw new Error('connect ECONNREFUSED 10.0.0.5:5432 password=secret');
  };
  await withApi({ store, releaseVersion: '1.0.0' }, async (origin) => {
    const { response, body } = await request(origin, '/health/ready');
    assert.equal(response.status, 503);
    assert.deepEqual(body, { status: 'not_ready', version: '1.0.0' });
    assert.doesNotMatch(JSON.stringify(body), /ECONNREFUSED|10\.0\.0\.5|secret/);
  });
});

test('вариант 2: GET /health/version возвращает версию без обращения к базе', async () => {
  await withApi({ store: forbiddenStore(), releaseVersion: '1.0.0' }, async (origin) => {
    const { response, body } = await request(origin, '/health/version');
    assert.equal(response.status, 200);
    assert.deepEqual(body, { version: '1.0.0' });
  });
});
