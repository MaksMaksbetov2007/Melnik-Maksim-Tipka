import { useCallback, useEffect, useRef, useState } from 'react';

const EMPTY_SNAPSHOT = { tasks: [], categories: [], meta: { total: 0 } };

// api передаётся зависимостью, поэтому хук проверяется без настоящей сети.
export function useTaskData({ api, filters }) {
  const [snapshot, setSnapshot] = useState(EMPTY_SNAPSHOT);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [mutationError, setMutationError] = useState(null);
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(0);

  // Служебные ссылки: не вызывают перерисовку.
  const mountedRef = useRef(false);
  const mutationRef = useRef(null); // контроллер текущей мутации (блокировка повтора)

  const { q, completed, priority, categoryId } = filters;

  // Эффект монтирования: признак активности восстанавливается в setup (StrictMode).
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      mutationRef.current?.abort();
    };
  }, []);

  // Загрузка при смене api, фильтров и счётчика обновлений.
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function run() {
      setStatus('loading');
      setError(null);
      try {
        const data = await api.loadInitialData(
          { q, completed, priority, categoryId },
          { signal: controller.signal },
        );
        if (!active) return;
        setSnapshot(data);
        setStatus('ready');
      } catch (loadError) {
        if (!active || controller.signal.aborted) return;
        setError(loadError);
        setStatus('error');
      }
    }

    void run();
    return () => {
      active = false;
      controller.abort();
    };
  }, [api, q, completed, priority, categoryId, revision]);

  const refresh = useCallback(() => {
    setRevision(value => value + 1);
  }, []);

  // Общая функция мутации: блокировка, отмена при unmount, повторный GET при успехе.
  const mutate = useCallback(async operation => {
    if (!mountedRef.current || mutationRef.current !== null) return false;
    const controller = new AbortController();
    mutationRef.current = controller;
    setPending(true);
    setMutationError(null);
    try {
      await operation({ signal: controller.signal });
      if (!mountedRef.current || controller.signal.aborted) return false;
      setRevision(value => value + 1);
      return true;
    } catch (mutateError) {
      if (!mountedRef.current || controller.signal.aborted) return false;
      setMutationError(mutateError);
      return false;
    } finally {
      // Освобождаем только собственный контроллер.
      if (mutationRef.current === controller) mutationRef.current = null;
      if (mountedRef.current) setPending(false);
    }
  }, []);

  const saveTask = useCallback((id, value) => mutate(options => (
    id === null || id === undefined
      ? api.createTask(value, options)
      : api.updateTask(id, value, options)
  )), [api, mutate]);

  const toggleTask = useCallback(task => mutate(options => (
    api.setTaskCompleted(task.id, !task.completed, options)
  )), [api, mutate]);

  const deleteTask = useCallback(id => mutate(options => api.deleteTask(id, options)), [api, mutate]);

  const resetData = useCallback(() => mutate(options => api.resetDemoData(options)), [api, mutate]);

  return { snapshot, status, error, mutationError, pending, refresh, saveTask, toggleTask, deleteTask, resetData };
}
