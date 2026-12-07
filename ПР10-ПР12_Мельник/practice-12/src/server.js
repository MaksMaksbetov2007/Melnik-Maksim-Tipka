import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { createPool } from './db.js';
import { createPostgresStore } from './store.js';

let pool;
try {
  const config = loadConfig();
  pool = createPool(config.databaseUrl);
  const store = createPostgresStore(pool);
  await store.ping();

  const server = createApp(store, config).listen(config.port, '127.0.0.1', (error) => {
    if (error) throw error;
    console.log(`API: http://127.0.0.1:${config.port}/api (PostgreSQL подключён)`);
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(() => pool.end()));
  }
} catch (error) {
  console.error('Запуск невозможен:', error.code ?? error.message);
  process.exitCode = 1;
  await pool?.end();
}
