'use server';
import { revalidatePath } from 'next/cache';
import type { RowDataPacket } from 'mysql2/promise';
import { assertAdmin } from '@/lib/server/auth';
import { getPool } from '@/lib/server/db';
import { changeOrderStatus, deliverOrder, OrderActionError, recordOrderPayment } from '@/lib/server/orders';
import { isStatus } from '@/features/orders/status';
import { catalogChanged, str, tkToPoisha, type ActionState } from './common';

const done = (orderNo: string, message: string): ActionState => { revalidatePath(`/admin/orders/${orderNo}`); revalidatePath('/admin/orders'); return { ok: true, message }; };
const fail = (e: unknown): ActionState => { if (e instanceof OrderActionError) return { message: e.message }; throw e; };

export async function setOrderStatusAction(_: ActionState, f: FormData): Promise<ActionState> {
  const admin = await assertAdmin();
  const orderNo = str(f, 'orderNo', 30);
  const to = str(f, 'status', 20);
  if (!isStatus(to) || to === 'delivered') return { message: 'Choose a valid status' };
  try { await changeOrderStatus(orderNo, to, { userId: admin.id, role: 'admin' }, str(f, 'note', 500)); } catch (e) { return fail(e); }
  if (to === 'cancelled') catalogChanged();
  return done(orderNo, `Order moved to ${to.replace(/_/g, ' ')}.`);
}

export async function deliverOrderAction(_: ActionState, f: FormData): Promise<ActionState> {
  const admin = await assertAdmin();
  const orderNo = str(f, 'orderNo', 30);
  const collected = tkToPoisha(f.get('collected')) ?? 0;
  if (Number.isNaN(collected)) return { message: 'Enter the amount collected' };
  try {
    const r = await deliverOrder(orderNo, { userId: admin.id, role: 'admin' }, collected, str(f, 'method', 20) || 'cash', str(f, 'note', 200));
    return done(orderNo, `Delivered. Collected ৳${r.collected / 100}${r.due ? `, due ৳${r.due / 100}` : ''}.`);
  } catch (e) { return fail(e); }
}

export async function recordPaymentAction(_: ActionState, f: FormData): Promise<ActionState> {
  const admin = await assertAdmin();
  const orderNo = str(f, 'orderNo', 30);
  const amount = tkToPoisha(f.get('amount'));
  if (!amount || Number.isNaN(amount)) return { message: 'Enter an amount' };
  try { await recordOrderPayment(orderNo, amount, str(f, 'method', 20) || 'cash', str(f, 'note', 200), admin.id); } catch (e) { return fail(e); }
  return done(orderNo, 'Payment recorded.');
}

export async function assignDeliveryAction(_: ActionState, f: FormData): Promise<ActionState> {
  const admin = await assertAdmin();
  const pool = getPool()!;
  const orderNo = str(f, 'orderNo', 30);
  const staff = Number(f.get('staffId')) || null;
  if (staff) {
    const [r] = await pool.query<RowDataPacket[]>("SELECT name FROM users WHERE id = ? AND role = 'delivery' AND is_active = 1", [staff]);
    if (!r[0]) return { message: 'Choose an active delivery person' };
  }
  const [o] = await pool.query<RowDataPacket[]>('SELECT id, status FROM orders WHERE order_no = ?', [orderNo]);
  if (!o[0]) return { message: 'Order not found' };
  await pool.query('UPDATE orders SET assigned_to = ? WHERE id = ?', [staff, o[0].id]);
  await pool.query('INSERT INTO order_status_log (order_id, status, note, changed_by) VALUES (?,?,?,?)', [o[0].id, o[0].status, staff ? 'Assigned to delivery staff' : 'Delivery unassigned', admin.id]);
  return done(orderNo, staff ? 'Delivery person assigned.' : 'Unassigned.');
}

export async function saveAdminNoteAction(_: ActionState, f: FormData): Promise<ActionState> {
  await assertAdmin();
  const orderNo = str(f, 'orderNo', 30);
  await getPool()!.query('UPDATE orders SET admin_note = ? WHERE order_no = ?', [str(f, 'adminNote', 500), orderNo]);
  return done(orderNo, 'Note saved.');
}
