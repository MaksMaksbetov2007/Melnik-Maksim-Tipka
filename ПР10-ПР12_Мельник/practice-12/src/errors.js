export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    Object.assign(this, { status, code, details });
  }
}

export const notFound = (id) => new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id });

const parserErrors = {
  'entity.parse.failed': [400, 'INVALID_JSON', 'Некорректный JSON.'],
  'entity.too.large': [413, 'PAYLOAD_TOO_LARGE', 'Тело запроса больше 16 КиБ.'],
  'encoding.unsupported': [415, 'UNSUPPORTED_MEDIA_TYPE', 'Сжатие не поддерживается.'],
  'charset.unsupported': [415, 'UNSUPPORTED_MEDIA_TYPE', 'Кодировка не поддерживается.'],
};

function fromDatabase(code = '') {
  if (code === '23503') {
    return new ApiError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку.', { categoryId: 'Неизвестная категория.' });
  }
  if (['23502', '23514', '22001'].includes(code)) {
    return new ApiError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку.');
  }
  if (/^08|^57P01$|^ECONN|^ETIMEDOUT$/.test(code)) {
    return new ApiError(503, 'DATABASE_UNAVAILABLE', 'База данных недоступна.');
  }
  return null;
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  let known = error instanceof ApiError ? error : null;
  if (!known && parserErrors[error.type]) known = new ApiError(...parserErrors[error.type]);
  known ??= fromDatabase(error.code);
  if (!known) {
    console.error(error.code ?? error.name);
    known = new ApiError(500, 'INTERNAL_ERROR', 'Внутренняя ошибка сервера.');
  }
  const { status, code, message, details } = known;
  res.status(status).json({ error: { code, message, ...(details && { details }) } });
}
