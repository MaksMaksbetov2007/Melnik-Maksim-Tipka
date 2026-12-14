const ENVIRONMENTS = ['development', 'test', 'production'];
const LOG_LEVELS = ['debug', 'info', 'warn', 'error'];

function parsePort(raw) {
  if (!/^\d+$/.test(raw)) {
    throw new Error('API_PORT должен быть целым числом от 1024 до 65535.');
  }
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error('API_PORT должен быть целым числом от 1024 до 65535.');
  }
  return port;
}

function parseBoolean(raw, name) {
  if (raw === undefined) {
    return false;
  }
  if (raw === 'true') {
    return true;
  }
  if (raw === 'false') {
    return false;
  }
  throw new Error(`${name} должен быть true или false.`);
}

function parseHost(raw) {
  if (raw.length === 0 || raw.length > 255 || /\s/.test(raw)) {
    throw new Error('API_HOST должен быть непустой строкой без пробелов (до 255 символов).');
  }
  return raw;
}

function parseOneOf(raw, allowed, name) {
  if (!allowed.includes(raw)) {
    throw new Error(`${name} должен быть одним из: ${allowed.join(', ')}.`);
  }
  return raw;
}

function parseVersion(raw) {
  if (!/^[A-Za-z0-9._-]{1,64}$/.test(raw)) {
    throw new Error('RELEASE_VERSION: 1-64 символа (буквы, цифры, точка, _ и -).');
  }
  return raw;
}

export function readConfig(env = process.env) {
  const connectionString = env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('Не задан DATABASE_URL. Создайте .env по образцу .env.example.');
  }

  const config = {
    host: parseHost(env.API_HOST ?? '127.0.0.1'),
    port: parsePort(env.API_PORT ?? '5505'),
    connectionString,
    enableDebugReset: parseBoolean(env.ENABLE_DEBUG_RESET, 'ENABLE_DEBUG_RESET'),
    environment: parseOneOf(env.NODE_ENV ?? 'development', ENVIRONMENTS, 'NODE_ENV'),
    logLevel: parseOneOf(env.LOG_LEVEL ?? 'info', LOG_LEVELS, 'LOG_LEVEL'),
    releaseVersion: parseVersion(env.RELEASE_VERSION ?? '0.0.0-local'),
  };

  // Опасный маршрут сброса данных в production запрещён кодом, а не только документацией
  if (config.environment === 'production' && config.enableDebugReset) {
    throw new Error('ENABLE_DEBUG_RESET=true запрещён при NODE_ENV=production.');
  }
  return config;
}
