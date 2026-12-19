'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import { createSession, destroyOtherSessions, destroySession, getCurrentUser, homeFor, normalizePhone, safeNext, type Role } from '@/lib/server/auth';
import { dummyVerify, hashPassword, verifyPassword } from '@/lib/server/password';
import { rateLimit, resetRateLimit } from '@/lib/server/rate-limit';
import { changePasswordSchema, fieldErrors, loginSchema, profileSchema, registerSchema, type FormState } from './schema';

const NO_DB: FormState = { message: 'Accounts work after the database is connected.' };

async function clientIp() {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'local';
}

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const pool = getPool();
  if (!pool) return NO_DB;
  const parsed = loginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error.issues) };
  const raw = parsed.data.identifier;
  const isEmail = raw.includes('@');
  const ident = isEmail ? raw.toLowerCase() : normalizePhone(raw);

  const ip = await clientIp();
  const byIp = rateLimit(`login:ip:${ip}`, 20, 15 * 60_000);
  const byId = rateLimit(`login:id:${ident}`, 5, 15 * 60_000);
  if (!byIp.ok || !byId.ok) return { message: `Too many attempts. Try again in ${Math.ceil(Math.max(byIp.retryAfter, byId.retryAfter) / 60)} minutes.` };

  const [rows] = await pool.query<RowDataPacket[]>(`SELECT id, name, role, password_hash, is_active FROM users WHERE ${isEmail ? 'LOWER(email)' : 'phone'} = ? LIMIT 1`, [ident]);
  const u = rows[0];
  const ok = u ? await verifyPassword(u.password_hash, parsed.data.password) : await dummyVerify(parsed.data.password);
  if (!u || !ok) return { message: 'Wrong mobile number / email or password.' };
  if (!u.is_active) return { message: 'This account is disabled. Please call us.' };

  resetRateLimit(`login:id:${ident}`);
  const role = (['admin', 'delivery'].includes(u.role) ? u.role : 'customer') as Role;
  await createSession({ id: u.id, name: u.name, role }, (await headers()).get('user-agent') ?? '');
  // Only follow ?next= into the area this role may use.
  const next = safeNext(form.get('next'), '');
  const home = homeFor(role);
  const allowed = next && (role === 'customer' ? !next.startsWith('/admin') && !next.startsWith('/delivery') : next.startsWith(home));
  redirect(allowed ? next : home);
}

export async function registerAction(_: FormState, form: FormData): Promise<FormState> {
  const pool = getPool();
  if (!pool) return NO_DB;
  const parsed = registerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error.issues) };
  const ip = await clientIp();
  if (!rateLimit(`register:${ip}`, 5, 60 * 60_000).ok) return { message: 'Too many sign-ups from this network. Try again later.' };

  const d = parsed.data;
  const phone = normalizePhone(d.phone);
  try {
    const [res] = await pool.query<ResultSetHeader>(
      'INSERT INTO users (role, name, restaurant_name, phone, email, password_hash, area, address) VALUES (?,?,?,?,?,?,?,?)',
      ['customer', d.name, d.restaurantName, phone, d.email ? d.email.toLowerCase() : null, await hashPassword(d.password), d.area, d.address],
    );
    // Link earlier guest orders placed with the same phone number.
    await pool.query('UPDATE orders SET user_id = ? WHERE phone = ? AND user_id IS NULL', [res.insertId, phone]);
    await createSession({ id: res.insertId, name: d.name, role: 'customer' }, (await headers()).get('user-agent') ?? '');
  } catch (e) {
    if ((e as { code?: string; message?: string }).code === 'ER_DUP_ENTRY') {
      return (e as { message?: string }).message?.includes('email')
        ? { errors: { email: 'An account with this email already exists.' } }
        : { errors: { phone: 'An account with this number already exists. Please log in.' } };
    }
    throw e;
  }
  redirect(safeNext(form.get('next'), '/account'));
}

export async function logoutAction() {
  await destroySession();
  redirect('/');
}

export async function updateProfileAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  const pool = getPool();
  if (!user || !pool) return { message: 'Please log in again.' };
  const parsed = profileSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error.issues) };
  const d = parsed.data;
  try {
    await pool.query('UPDATE users SET name = ?, restaurant_name = ?, email = ?, area = ?, address = ? WHERE id = ?', [d.name, d.restaurantName, d.email ? d.email.toLowerCase() : null, d.area, d.address, user.id]);
  } catch (e) {
    if ((e as { code?: string }).code === 'ER_DUP_ENTRY') return { errors: { email: 'This email is used by another account.' } };
    throw e;
  }
  return { ok: true, message: 'Profile saved.' };
}

export async function changePasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  const pool = getPool();
  if (!user || !pool) return { message: 'Please log in again.' };
  const parsed = changePasswordSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error.issues) };
  if (!rateLimit(`pw:${user.id}`, 5, 15 * 60_000).ok) return { message: 'Too many attempts. Try again later.' };
  const [rows] = await pool.query<RowDataPacket[]>('SELECT password_hash FROM users WHERE id = ?', [user.id]);
  if (!rows[0] || !(await verifyPassword(rows[0].password_hash, parsed.data.current))) return { errors: { current: 'Current password is wrong' } };
  await pool.query('UPDATE users SET password_hash = ?, must_change_password = 0 WHERE id = ?', [await hashPassword(parsed.data.password), user.id]);
  await destroyOtherSessions(user.id);
  return { ok: true, message: 'Password changed. Other devices were signed out.' };
}
