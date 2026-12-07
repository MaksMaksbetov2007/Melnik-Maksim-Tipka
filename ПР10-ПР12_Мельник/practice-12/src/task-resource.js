import { notFound } from './errors.js';
import { parseId } from './validation.js';

export const requireTask = (store) => async (req, res, next) => {
  const id = parseId(req.params.id);
  const task = await store.getTask(id);
  if (!task) throw notFound(id);
  req.task = task;
  next();
};
