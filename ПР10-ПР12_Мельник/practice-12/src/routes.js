// Маршруты чтения (безопасные методы GET) и сборка роутера
import express from 'express';
import { ApiError } from './errors.js';
import { requireTask } from './task-resource.js';
import { parseFilters } from './validation.js';
import { registerWriteRoutes } from './write-routes.js';

const methodNotAllowed = (allow) => (req, res, next) => {
  res.set('Allow', allow);
  next(new ApiError(405, 'METHOD_NOT_ALLOWED', 'Метод не поддерживается.'));
};

function registerReadRoutes(router, store) {
  router.get('/health', async (req, res) => {
    await store.ping();
    res.json({ data: { status: 'ok', database: 'connected' } });
  });
  router.get('/categories', async (req, res) => res.json({ data: await store.listCategories() }));
  router.get('/tasks', async (req, res) => {
    const data = await store.listTasks(parseFilters(req.query));
    res.json({ data, meta: { total: data.length } });
  });
  router.get('/tasks/:id', requireTask(store), (req, res) => res.json({ data: req.task }));
}

export function createRouter(store, { debugReset = false } = {}) {
  const router = express.Router();

  registerReadRoutes(router, store);
  registerWriteRoutes(router, store);

  if (debugReset) {
    router.post('/debug/reset', async (req, res) => {
      res.json({ data: { reset: true, total: await store.reset() } });
    });
    router.all('/debug/reset', methodNotAllowed('POST, OPTIONS'));
  }

  router.all(['/health', '/categories'], methodNotAllowed('GET, HEAD, OPTIONS'));
  router.all('/tasks', methodNotAllowed('GET, HEAD, POST, OPTIONS'));
  router.all('/tasks/:id', methodNotAllowed('GET, HEAD, PATCH, DELETE, OPTIONS'));
  return router;
}
