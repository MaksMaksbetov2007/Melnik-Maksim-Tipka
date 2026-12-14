import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const SECRET_KEYS = new Set(['password', 'authorization', 'cookie', 'connectionstring']);

// Заменяет секретные поля на [REDACTED], в том числе во вложенных объектах и массивах
function redact(value) {
  if (Array.isArray(value)) {
    return value.map(redact);
  }
  if (value !== null && typeof value === 'object') {
    const result = {};
    for (const [key, item] of Object.entries(value)) {
      result[key] = SECRET_KEYS.has(key.toLowerCase()) ? '[REDACTED]' : redact(item);
    }
    return result;
  }
  return value;
}

export function createLogger({
  level = 'info',
  output = (line) => process.stdout.write(line),
  clock = () => new Date(),
} = {}) {
  if (!Object.hasOwn(LEVELS, level)) {
    throw new Error(`Неизвестный уровень логов: ${level}`);
  }

  function write(eventLevel, event, fields = {}) {
    if (LEVELS[eventLevel] < LEVELS[level]) {
      return;
    }
    const entry = { timestamp: clock().toISOString(), level: eventLevel, event, ...redact(fields) };
    output(`${JSON.stringify(entry)}\n`);
  }

  return {
    debug: (event, fields) => write('debug', event, fields),
    info: (event, fields) => write('info', event, fields),
    warn: (event, fields) => write('warn', event, fields),
    error: (event, fields) => write('error', event, fields),
  };
}

// Middleware: присваивает запросу id и пишет одну запись, когда ответ отправлен
export function requestLogger({
  logger,
  createRequestId = randomUUID,
  clock = () => performance.now(),
}) {
  return (req, res, next) => {
    const requestId = createRequestId();
    const startedAt = clock();
    req.requestId = requestId;
    res.set('X-Request-Id', requestId);

    res.on('finish', () => {
      logger.info('http_request', {
        requestId,
        method: req.method,
        path: req.originalUrl.split('?')[0], // query string в лог не попадает
        status: res.statusCode,
        durationMs: Math.round((clock() - startedAt) * 10) / 10,
      });
    });
    next();
  };
}
