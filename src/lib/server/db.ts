import 'server-only';
import mysql, { type Pool } from 'mysql2/promise';
import { env, dbConfigured } from './env';

const g = globalThis as unknown as { __rbPool?: Pool };

/** Network errors raised while opening a connection: the query was never sent, so trying again is safe. */
const CONNECT_ERRORS = new Set(['ETIMEDOUT', 'ECONNREFUSED', 'ECONNRESET', 'ENETUNREACH', 'EHOSTUNREACH', 'EAI_AGAIN', 'PROTOCOL_CONNECTION_LOST']);

function isConnectError(e: unknown): boolean {
  const err = e as { code?: string; syscall?: string; errors?: unknown[]; fatal?: boolean };
  if (err?.syscall === 'connect' && CONNECT_ERRORS.has(err.code ?? '')) return true;
  // Node tries IPv4 and IPv6 together and reports both failures as one AggregateError.
  if (Array.isArray(err?.errors)) return err.errors.length > 0 && err.errors.every(isConnectError);
  return false;
}

async function withRetry<T>(run: () => Promise<T>, tries = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await run();
    } catch (e) {
      if (i >= tries || !isConnectError(e)) throw e;
      await new Promise((r) => setTimeout(r, 300 * i));
    }
  }
}

/** Shared MySQL pool (one per server instance, reused across hot reloads). */
export function getPool(): Pool | null {
  if (!dbConfigured) return null;
  if (!g.__rbPool) {
    const conn = env.DATABASE_URL
      ? { uri: env.DATABASE_URL }
      : { host: env.DB_HOST, port: env.DB_PORT, user: env.DB_USER, password: env.DB_PASSWORD, database: env.DB_NAME };
    const pool = mysql.createPool({
      ...conn,
      connectionLimit: 5,
      connectTimeout: 15_000,
      // Keep idle sockets alive and drop them before a remote server's wait_timeout closes them.
      enableKeepAlive: true,
      keepAliveInitialDelay: 10_000,
      maxIdle: 5,
      idleTimeout: 60_000,
      charset: 'utf8mb4',
      // Dhaka has no daylight saving: keep MySQL's NOW()/CURDATE() and JS dates on the same clock.
      timezone: '+06:00',
    });
    pool.on('connection', (c) => {
      c.query("SET time_zone = '+06:00'");
    });
    // Retry only when the connection could not be opened; a failed query is never sent twice.
    const query = pool.query.bind(pool);
    const execute = pool.execute.bind(pool);
    const getConnection = pool.getConnection.bind(pool);
    pool.query = ((...args: Parameters<typeof query>) => withRetry(() => query(...args))) as typeof pool.query;
    pool.execute = ((...args: Parameters<typeof execute>) => withRetry(() => execute(...args))) as typeof pool.execute;
    pool.getConnection = (() => withRetry(() => getConnection())) as typeof pool.getConnection;
    g.__rbPool = pool;
  }
  return g.__rbPool;
}
