import { createApp } from './app.js';
import { createStore } from './store.js';

const port = Number(process.argv[2] ?? process.env.API_PORT ?? 5505);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Порт: 1024–65535');

createApp(createStore()).listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log(`API: http://127.0.0.1:${port}/api`);
});
