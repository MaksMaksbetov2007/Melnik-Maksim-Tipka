import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPostgresStore } from '../src/store.js';

test('reset при ошибке делает ROLLBACK и освобождает клиента', async () => {
  const log = [];
  const client = {
    async query(text) {
      log.push(text);
      if (text.startsWith('INSERT')) throw new Error('сбой');
    },
    release: () => log.push('release'),
  };
  const store = createPostgresStore({ connect: async () => client });
  await assert.rejects(store.reset(), /сбой/);
  assert.deepEqual(log.slice(-2), ['ROLLBACK', 'release']);
});
