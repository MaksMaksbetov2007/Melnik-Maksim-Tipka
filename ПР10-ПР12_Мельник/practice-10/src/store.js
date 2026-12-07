import { categories, tasks as seed } from './data.js';

export function createStore() {
  let tasks;
  let nextId;

  function reset() {
    tasks = seed.map((task) => ({ ...task }));
    nextId = Math.max(...tasks.map((task) => task.id)) + 1;
    return tasks.length;
  }
  reset();

  const find = (id) => tasks.find((task) => task.id === id);
  const copy = (task) => (task ? { ...task } : null);

  return {
    reset,
    listCategories: () => categories.map((category) => ({ ...category })),
    listTasks({ completed, priority, categoryId, q } = {}) {
      return tasks
        .filter((t) => completed === undefined || t.completed === completed)
        .filter((t) => priority === undefined || t.priority === priority)
        .filter((t) => categoryId === undefined || t.categoryId === categoryId)
        .filter((t) => q === undefined || t.title.toLowerCase().includes(q.toLowerCase()))
        .map(copy);
    },
    getTask: (id) => copy(find(id)),
    createTask({ title, priority, categoryId }) {
      const task = { id: nextId++, title, completed: false, priority, categoryId };
      tasks.push(task);
      return copy(task);
    },
    updateTask(id, changes) {
      const task = find(id);
      if (!task) return null;
      Object.assign(task, changes, { id: task.id });
      return copy(task);
    },
    deleteTask(id) {
      const index = tasks.findIndex((task) => task.id === id);
      if (index === -1) return false;
      tasks.splice(index, 1);
      return true;
    },
  };
}
