import 'server-only';
import mysql, { type Pool } from 'mysql2/promise';
import { env, dbConfigured } from './env';

const g = globalThis as unknown as { __rbPool?: Pool };

/** Shared MySQL pool (one per server instance, reused across hot reloads). */
export function getPool(): Pool | null {
  if (!dbConfigured) return null;
  if (!g.__rbPool) {
    const conn = env.DATABASE_URL
      ? { uri: env.DATABASE_URL }
      : { host: env.DB_HOST, port: env.DB_PORT, user: env.DB_USER, password: env.DB_PASSWORD, database: env.DB_NAME };
    g.__rbPool = mysql.createPool({
      ...conn,
      connectionLimit: 5,
      connectTimeout: 10_000,
      charset: 'utf8mb4',
      // Dhaka has no daylight saving: keep MySQL's NOW()/CURDATE() and JS dates on the same clock.
      timezone: '+06:00',
    });
    g.__rbPool.on('connection', (conn) => {
      conn.query("SET time_zone = '+06:00'");
    });
  }
  return g.__rbPool;
}
