export function loadConfig(env = process.env) {
  if (!env.DATABASE_URL) throw new Error('Не задана переменная DATABASE_URL (см. .env.example).');
  const port = Number(env.API_PORT ?? 5505);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('API_PORT: 1024–65535');
  return { port, databaseUrl: env.DATABASE_URL, debugReset: env.ENABLE_DEBUG_RESET === 'true' };
}
