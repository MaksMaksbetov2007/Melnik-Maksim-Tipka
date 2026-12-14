import { Router } from 'express';

// Данные процесса: сколько он работает и сколько памяти занимает
export function getRuntimeInfo() {
  const memory = process.memoryUsage();
  return {
    uptimeSeconds: Math.round(process.uptime()),
    memory: {
      rssMb: Math.round(memory.rss / 1024 / 1024),
      heapUsedMb: Math.round(memory.heapUsed / 1024 / 1024),
    },
  };
}

export function createHealthRouter({ store, releaseVersion = '0.0.0-local' } = {}) {
  const router = Router();

  // liveness: процесс жив. К базе данных не обращаемся
  router.get('/live', (req, res) => {
    res.json({ status: 'ok', ...getRuntimeInfo() });
  });

  // readiness: можно ли принимать запросы (нужна работающая база)
  router.get('/ready', async (req, res) => {
    let ready;
    try {
      ready = (await store.ping()) === true;
    } catch {
      ready = false; // причину наружу не отдаём
    }
    res.status(ready ? 200 : 503).json({
      status: ready ? 'ready' : 'not_ready',
      version: releaseVersion,
    });
  });

  // вариант 2: версия без обращения к базе
  router.get('/version', (req, res) => {
    res.json({ version: releaseVersion });
  });

  return router;
}
