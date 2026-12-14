// Корректное завершение: закрыть сервер, затем пул PostgreSQL, не дольше timeoutMs
export function createShutdown({ server, pool, logger, timeoutMs = 10000 }) {
  let running = null;

  return function shutdown(signal) {
    if (running) {
      return running; // повторный сигнал не запускает завершение второй раз
    }

    running = (async () => {
      logger.info('shutdown_started', { signal });

      const closing = (async () => {
        await new Promise((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
          server.closeIdleConnections?.();
        });
        await pool.end();
      })();

      let timer;
      const timeout = new Promise((resolve, reject) => {
        timer = setTimeout(
          () => reject(new Error('Завершение не уложилось в таймаут.')),
          timeoutMs,
        );
      });

      try {
        await Promise.race([closing, timeout]);
        logger.info('shutdown_completed', { signal });
      } catch (error) {
        logger.error('shutdown_failed', { signal, message: error.message });
        throw error;
      } finally {
        clearTimeout(timer);
      }
    })();

    return running;
  };
}
