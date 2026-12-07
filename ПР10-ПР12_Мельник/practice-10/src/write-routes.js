// Маршруты модификации состояния: POST, PATCH, DELETE
import { notFound } from './errors.js';
import { jsonBody } from './json-body.js';
import { requireTask } from './task-resource.js';
import { validateTaskInput } from './task-validation.js';
import { parseId } from './validation.js';

export function registerWriteRoutes(router, store) {
  const categoryIds = async () => new Set((await store.listCategories()).map((c) => c.id));

  router.post('/tasks', jsonBody, async (req, res) => {
    const value = validateTaskInput(req.body, { categoryIds: await categoryIds() });
    const task = await store.createTask(value);
    res.status(201).location(`/api/tasks/${task.id}`).json({ data: task });
  });

  router.patch('/tasks/:id', requireTask(store), jsonBody, async (req, res) => {
    const changes = validateTaskInput(req.body, { partial: true, categoryIds: await categoryIds() });
    const task = await store.updateTask(req.task.id, changes);
    if (!task) throw notFound(req.task.id);
    res.status(200).json({ data: task });
  });

  router.delete('/tasks/:id', async (req, res) => {
    const id = parseId(req.params.id);
    if (!(await store.deleteTask(id))) throw notFound(id);
    res.status(204).end();
  });
}
