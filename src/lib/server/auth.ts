import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { getPool } from './db';
import { env } from './env';

export const SESSION_COOKIE = 'rb_session';
/** Readable by the browser, only for showing "Hi, Name" in the header. Never trusted on the server. */
export const HINT_COOKIE = 'rb_user';
const TTL_DAYS = 30;

export type Role = 'customer' | 'admin' | 'delivery';

export const homeFor = (role: Role) => (role === 'admin' ? '/admin' : role === 'delivery' ? '/delivery' : '/account');
export interface SessionUser {
  id: number;
  role: Role;
  name: string;
  restaurantName: string;
  phone: string;
  email: string | null;
  area: string;
  address: string;
  mustChangePassword: boolean;
}

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

/** 01XXXXXXXXX form of a Bangladeshi mobile number. */
export const normalizePhone = (p: string) => p.replace(/[\s-]/g, '').replace(/^\+?88(?=01)/, '');

/** Only same-site relative paths, so ?next= can't send people to another site. */
export function safeNext(next: unknown, fallback: string) {
  return typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : fallback;
}

export async function createSession(user: Pick<SessionUser, 'id' | 'name' | 'role'>, userAgent = '') {
  const pool = getPool();
  if (!pool) throw new Error('Database not configured');
  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + TTL_DAYS * 864e5);
  await pool.query('INSERT INTO sessions (user_id, token_hash, expires_at, user_agent) VALUES (?,?,?,?)', [user.id, sha256(token), expires, userAgent.slice(0, 255)]);
  await pool.query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id]);
  // Housekeeping: drop expired sessions now and then.
  if (Math.random() < 0.05) await pool.query('DELETE FROM sessions WHERE expires_at < NOW()');
  const jar = await cookies();
  const secure = env.NODE_ENV === 'production';
  jar.set(SESSION_COOKIE, token, { httpOnly: true, secure, sameSite: 'lax', path: '/', expires });
  jar.set(HINT_COOKIE, encodeURIComponent(JSON.stringify({ n: user.name.split(' ')[0], r: user.role })), { httpOnly: false, secure, sameSite: 'lax', path: '/', expires });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  const pool = getPool();
  if (token && pool) await pool.query('DELETE FROM sessions WHERE token_hash = ?', [sha256(token)]);
  jar.delete(SESSION_COOKIE);
  jar.delete(HINT_COOKIE);
}

/** Signs the user out everywhere (after a password change), keeping the current session. */
export async function destroyOtherSessions(userId: number) {
  const pool = getPool();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!pool || !token) return;
  await pool.query<ResultSetHeader>('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?', [userId, sha256(token)]);
}

/** The signed-in user for this request, or null. Cached per request. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const pool = getPool();
  if (!pool) return null;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT u.id, u.role, u.name, u.restaurant_name, u.phone, u.email, u.area, u.address, u.must_change_password
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > NOW() AND u.is_active = 1 LIMIT 1`,
    [sha256(token)],
  );
  const r = rows[0];
  if (!r) return null;
  const role: Role = r.role === 'admin' || r.role === 'delivery' ? r.role : 'customer';
  return { id: r.id, role, name: r.name, restaurantName: r.restaurant_name, phone: r.phone, email: r.email, area: r.area, address: r.address, mustChangePassword: !!r.must_change_password };
});

/** For pages: sends visitors to log in, and users of another role to their own panel. */
export async function requireRole(role: Role, next: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (user.role !== role) redirect(homeFor(user.role));
  return user;
}
export const requireUser = (next = '/account') => requireRole('customer', next);
export const requireAdmin = (next = '/admin') => requireRole('admin', next);
export const requireDelivery = (next = '/delivery') => requireRole('delivery', next);

/** For server actions and route handlers: throws instead of redirecting. */
export async function assertRole(role: Role): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user || user.role !== role) throw new Error('Forbidden');
  return user;
}
export const assertAdmin = () => assertRole('admin');
