import express from 'express';
import { ApiError, errorHandler } from './errors.js';
import { createRouter } from './routes.js';

export function createApp(store, options) {
  const app = express();
  app.use((req, res, next) => {
    res.set({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, POST, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Accept, Content-Type',
      'Access-Control-Expose-Headers': 'Location',
    });
    if (req.method === 'OPTIONS') return res.status(204).end();
    next();
  });
  app.use('/api', createRouter(store, options));
  app.use((req, res, next) => next(new ApiError(404, 'NOT_FOUND', 'Маршрут не найден.')));
  app.use(errorHandler);
  return app;
}
