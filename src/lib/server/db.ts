import 'server-only';
import mysql, { type Pool } from 'mysql2/promise';
import { env, dbConfigured } from './env';

const g = globalThis as unknown as { __rbPool?: Pool };

/** Shared MySQL pool (one per server instance, reused across hot reloads). */
export function getPool(): Pool | null {
  if (!dbConfigured) return null;
  if (!g.__rbPool) {
    g.__rbPool = mysql.createPool({
      host: env.DB_HOST,
      port: env.DB_PORT,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
      database: env.DB_NAME,
      connectionLimit: 5,
      connectTimeout: 10_000,
      charset: 'utf8mb4',
      timezone: 'Z',
    });
  }
  return g.__rbPool;
}
