import pg from 'pg';

export function createPool(connectionString) {
  const pool = new pg.Pool({ connectionString, max: 10, connectionTimeoutMillis: 3000 });
  pool.on('error', (error) => console.error('Ошибка простаивающего клиента:', error.code));
  return pool;
}
