import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { createStore } from '../src/store.js';

let server;
let base;
before(async () => {
  server = createApp(createStore()).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => server.close());

const send = (path, method, body) =>
  fetch(base + path, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body,
  });

test('POST -> PATCH -> DELETE', async () => {
  const created = await send('/tasks', 'POST', '{"title":" Защита ","priority":"high","categoryId":2}');
  assert.equal(created.status, 201);
  assert.equal(created.headers.get('location'), '/api/tasks/35');
  const patched = await send('/tasks/35', 'PATCH', '{"completed":true}');
  assert.equal((await patched.json()).data.title, 'Защита');
  assert.equal((await send('/tasks/35', 'DELETE')).status, 204);
  assert.equal((await send('/tasks/35', 'DELETE')).status, 404);
});

test('ошибка одного поля не меняет задачу', async () => {
  const response = await send('/tasks/4', 'PATCH', '{"title":"Новое","categoryId":999}');
  assert.equal(response.status, 400);
  const { data } = await (await send('/tasks/4', 'GET')).json();
  assert.equal(data.title, 'Спроектировать маршруты');
});

test('ошибки разбора тела и id', async () => {
  assert.equal((await send('/tasks', 'POST', '{')).status, 400);
  assert.equal((await send('/tasks', 'POST')).status, 415);
  assert.equal((await send('/tasks/4abc', 'PATCH')).status, 400);
  assert.equal((await send('/tasks/2', 'PATCH')).status, 404);
  assert.equal((await send('/tasks', 'PUT')).status, 405);
});
