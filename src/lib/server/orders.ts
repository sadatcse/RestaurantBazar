import 'server-only';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from './db';
import { restoreOrderStock } from './inventory';
import { addCustomerEntry, refreshOrderPayment } from './ledger';
import { NEXT_STATUSES, isStatus, type OrderStatus } from '@/features/orders/status';
import type { Page } from '@/lib/catalog/types';
import { getCategory } from '@/lib/catalog/repository';

export interface OrderSummary {
  id: number; orderNo: string; status: OrderStatus; restaurantName: string; contactName: string; phone: string; area: string; address: string;
  total: number; amountPaid: number; paymentStatus: string; paymentMethod: string; itemCount: number; createdAt: string;
  userId: number | null; assignedTo: number | null; assignedName: string | null; deliverySlot: string;
}
export interface OrderDetail extends OrderSummary {
  note: string; adminNote: string; subtotal: number; deliveryFee: number; deliveredAt: string | null;
  items: { productId: string; sku: string; name: string; variantLabel: string; qty: number; unitPrice: number; lineTotal: number }[];
  log: { status: OrderStatus; note: string; createdAt: string; byName: string | null }[];
  payments: { method: string; amount: number; note: string; createdAt: string }[];
}

export interface OrderFilters {
  userId?: number; status?: string; q?: string; from?: string; to?: string; area?: string; paymentMethod?: string; paymentStatus?: string;
  assignedTo?: number | 'none'; category?: string; minTotal?: number; maxTotal?: number; sort?: 'newest' | 'oldest' | 'total-desc' | 'total-asc';
  page?: number; limit?: number;
}

const iso = (d: Date | string | null) => (d ? new Date(d).toISOString() : null);
const MAX_LIMIT = 100;

function db() {
  const pool = getPool();
  if (!pool) throw new Error('Database not connected');
  return pool;
}

function mapSummary(r: RowDataPacket): OrderSummary {
  return {
    id: r.id, orderNo: r.order_no, status: isStatus(r.status) ? r.status : 'pending', restaurantName: r.restaurant_name, contactName: r.contact_name,
    phone: r.phone, area: r.area, address: r.address, total: r.total, amountPaid: r.amount_paid ?? 0, paymentStatus: r.payment_status ?? 'unpaid',
    paymentMethod: r.payment_method, itemCount: Number(r.item_count ?? 0), createdAt: iso(r.created_at)!, userId: r.user_id,
    assignedTo: r.assigned_to ?? null, assignedName: r.assigned_name ?? null, deliverySlot: r.delivery_slot,
  };
}

async function buildWhere(f: OrderFilters) {
  const where: string[] = ['1=1'];
  const params: unknown[] = [];
  if (f.userId !== undefined) { where.push('o.user_id = ?'); params.push(f.userId); }
  if (f.status === 'active') where.push("o.status IN ('pending','confirmed','processing','out_for_delivery')");
  else if (isStatus(f.status)) { where.push('o.status = ?'); params.push(f.status); }
  if (f.q) {
    const like = `%${f.q.slice(0, 80).replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    where.push('(o.order_no LIKE ? OR o.restaurant_name LIKE ? OR o.phone LIKE ? OR o.contact_name LIKE ? OR o.address LIKE ?)');
    params.push(like, like, like, like, like);
  }
  if (f.from && /^\d{4}-\d{2}-\d{2}$/.test(f.from)) { where.push('o.created_at >= ?'); params.push(`${f.from} 00:00:00`); }
  if (f.to && /^\d{4}-\d{2}-\d{2}$/.test(f.to)) { where.push('o.created_at <= ?'); params.push(`${f.to} 23:59:59`); }
  if (f.area) { where.push('o.area = ?'); params.push(f.area); }
  if (f.paymentMethod) { where.push('o.payment_method = ?'); params.push(f.paymentMethod); }
  if (f.paymentStatus && ['unpaid', 'partial', 'paid'].includes(f.paymentStatus)) { where.push('o.payment_status = ?'); params.push(f.paymentStatus); }
  if (f.assignedTo === 'none') where.push('o.assigned_to IS NULL');
  else if (typeof f.assignedTo === 'number') { where.push('o.assigned_to = ?'); params.push(f.assignedTo); }
  if (f.category) {
    const hit = await getCategory(f.category);
    if (hit) { where.push('EXISTS (SELECT 1 FROM order_items oi JOIN products pr ON pr.id = oi.product_id WHERE oi.order_id = o.id AND pr.category_id IN (?))'); params.push(hit.ids); }
  }
  if (f.minTotal) { where.push('o.total >= ?'); params.push(f.minTotal * 100); }
  if (f.maxTotal) { where.push('o.total <= ?'); params.push(f.maxTotal * 100); }
  return { where: where.join(' AND '), params };
}

const SELECT = `SELECT o.*, d.name AS assigned_name, (SELECT COALESCE(SUM(qty),0) FROM order_items i WHERE i.order_id = o.id) AS item_count
  FROM orders o LEFT JOIN users d ON d.id = o.assigned_to`;

export async function listOrders(f: OrderFilters): Promise<Page<OrderSummary> & { sum: number }> {
  const page = Math.max(1, Math.floor(f.page ?? 1));
  const limit = Math.min(MAX_LIMIT, Math.max(1, Math.floor(f.limit ?? 20)));
  const pool = getPool();
  if (!pool) return { items: [], page, limit, total: 0, totalPages: 0, sum: 0 };
  const { where, params } = await buildWhere(f);
  const order = { newest: 'o.created_at DESC, o.id DESC', oldest: 'o.created_at ASC, o.id ASC', 'total-desc': 'o.total DESC, o.id DESC', 'total-asc': 'o.total ASC, o.id ASC' }[f.sort ?? 'newest'];
  const [[c]] = await pool.query<RowDataPacket[]>(`SELECT COUNT(*) n, COALESCE(SUM(o.total),0) s FROM orders o WHERE ${where}`, params);
  const [rows] = await pool.query<RowDataPacket[]>(`${SELECT} WHERE ${where} ORDER BY ${order} LIMIT ? OFFSET ?`, [...params, limit, (page - 1) * limit]);
  const total = Number(c.n);
  return { items: rows.map(mapSummary), page, limit, total, totalPages: Math.ceil(total / limit), sum: Number(c.s) };
}

/** All orders matching the filters (for CSV export), capped. */
export async function exportOrders(f: OrderFilters) {
  const { where, params } = await buildWhere(f);
  const [rows] = await db().query<RowDataPacket[]>(`${SELECT} WHERE ${where} ORDER BY o.created_at DESC LIMIT 5000`, params);
  return rows.map(mapSummary);
}

/** Pass userId / assignedTo to scope the lookup (returns null for orders the caller may not see). */
export async function getOrder(orderNo: string, scope: { userId?: number; assignedTo?: number } = {}): Promise<OrderDetail | null> {
  const pool = getPool();
  if (!pool || !/^RB-[A-Z0-9-]{4,20}$/.test(orderNo)) return null;
  const conds = ['o.order_no = ?'];
  const params: unknown[] = [orderNo];
  if (scope.userId !== undefined) { conds.push('o.user_id = ?'); params.push(scope.userId); }
  if (scope.assignedTo !== undefined) { conds.push('o.assigned_to = ?'); params.push(scope.assignedTo); }
  const [rows] = await pool.query<RowDataPacket[]>(`${SELECT} WHERE ${conds.join(' AND ')} LIMIT 1`, params);
  const o = rows[0];
  if (!o) return null;
  const [[items], [log], [pays]] = await Promise.all([
    pool.query<RowDataPacket[]>('SELECT * FROM order_items WHERE order_id = ? ORDER BY id', [o.id]),
    pool.query<RowDataPacket[]>('SELECT l.*, u.name AS by_name, u.role FROM order_status_log l LEFT JOIN users u ON u.id = l.changed_by WHERE l.order_id = ? ORDER BY l.created_at, l.id', [o.id]),
    pool.query<RowDataPacket[]>("SELECT method, credit, note, created_at FROM customer_ledger WHERE order_id = ? AND entry_type = 'payment' ORDER BY id", [o.id]),
  ]);
  return {
    ...mapSummary(o),
    note: o.note, adminNote: o.admin_note ?? '', subtotal: o.subtotal, deliveryFee: o.delivery_fee, deliveredAt: iso(o.delivered_at),
    items: items.map((i) => ({ productId: i.product_id, sku: i.sku, name: i.name, variantLabel: i.variant_label, qty: i.qty, unitPrice: i.unit_price, lineTotal: i.line_total })),
    log: log.map((l) => ({ status: isStatus(l.status) ? l.status : 'pending', note: l.note, createdAt: iso(l.created_at)!, byName: l.role && l.role !== 'customer' ? l.by_name : null })),
    payments: pays.map((p) => ({ method: p.method, amount: p.credit, note: p.note, createdAt: iso(p.created_at)! })),
  };
}

export class OrderActionError extends Error {}

/**
 * Moves an order to a new status if allowed. Cancelling puts the stock back.
 * Delivery is done with deliverOrder() so the collected cash is recorded.
 */
export async function changeOrderStatus(orderNo: string, to: OrderStatus, by: { userId: number; role: 'admin' | 'customer' | 'delivery' }, note = '') {
  const pool = db();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query<RowDataPacket[]>('SELECT id, status, user_id, assigned_to FROM orders WHERE order_no = ? FOR UPDATE', [orderNo]);
    const o = rows[0];
    if (!o) throw new OrderActionError('Order not found');
    if (by.role === 'customer' && o.user_id !== by.userId) throw new OrderActionError('Order not found');
    if (by.role === 'delivery' && o.assigned_to !== by.userId) throw new OrderActionError('Order not found');
    const from = o.status as OrderStatus;
    const allowed =
      by.role === 'customer' ? from === 'pending' && to === 'cancelled'
      : by.role === 'delivery' ? to === 'out_for_delivery' && ['confirmed', 'processing'].includes(from)
      : NEXT_STATUSES[from]?.includes(to) && to !== 'delivered';
    if (!allowed) throw new OrderActionError(`Cannot change an order from ${from.replace(/_/g, ' ')} to ${to.replace(/_/g, ' ')}`);
    await conn.query('UPDATE orders SET status = ? WHERE id = ?', [to, o.id]);
    if (to === 'cancelled') await restoreOrderStock(conn, o.id, by.userId);
    await conn.query('INSERT INTO order_status_log (order_id, status, note, changed_by) VALUES (?,?,?,?)', [o.id, to, note.slice(0, 500), by.userId]);
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

/** Marks an order delivered: posts the charge and the money collected to the customer ledger. */
export async function deliverOrder(orderNo: string, by: { userId: number; role: 'admin' | 'delivery' }, collected: number, method: string, note = '') {
  const pool = db();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query<RowDataPacket[]>('SELECT * FROM orders WHERE order_no = ? FOR UPDATE', [orderNo]);
    const o = rows[0];
    if (!o) throw new OrderActionError('Order not found');
    if (by.role === 'delivery' && o.assigned_to !== by.userId) throw new OrderActionError('Order not found');
    const from = o.status as OrderStatus;
    const okFrom = by.role === 'delivery' ? ['out_for_delivery', 'confirmed', 'processing'].includes(from) : NEXT_STATUSES[from]?.includes('delivered') || ['confirmed', 'processing'].includes(from);
    if (!okFrom) throw new OrderActionError(`Cannot deliver an order that is ${from.replace(/_/g, ' ')}`);
    const outstanding = Math.max(0, o.total - o.amount_paid);
    const cash = Math.max(0, Math.min(Math.round(collected), outstanding));
    await conn.query('UPDATE orders SET status = ?, delivered_at = NOW(), amount_paid = amount_paid + ? WHERE id = ?', ['delivered', cash, o.id]);
    await refreshOrderPayment(conn, o.id);
    await addCustomerEntry(conn, { userId: o.user_id, phone: o.phone, orderId: o.id, type: 'charge', debit: o.total, note: `Order ${o.order_no} delivered`, by: by.userId });
    if (cash > 0) await addCustomerEntry(conn, { userId: o.user_id, phone: o.phone, orderId: o.id, type: 'payment', credit: cash, method, note: `Collected on delivery${note ? ` — ${note}` : ''}`, by: by.userId });
    const due = outstanding - cash;
    await conn.query('INSERT INTO order_status_log (order_id, status, note, changed_by) VALUES (?,?,?,?)',
      [o.id, 'delivered', [cash ? `Collected ৳${Math.round(cash / 100)} (${method})` : '', due ? `Due ৳${Math.round(due / 100)}` : '', note].filter(Boolean).join(' · ').slice(0, 500), by.userId]);
    await conn.commit();
    return { collected: cash, due };
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

/** Records a later payment against an order (e.g. the customer clears a due). */
export async function recordOrderPayment(orderNo: string, amount: number, method: string, note: string, by: number) {
  const pool = db();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query<RowDataPacket[]>('SELECT * FROM orders WHERE order_no = ? FOR UPDATE', [orderNo]);
    const o = rows[0];
    if (!o) throw new OrderActionError('Order not found');
    const amt = Math.max(0, Math.min(Math.round(amount), o.total - o.amount_paid));
    if (!amt) throw new OrderActionError('Nothing is due on this order');
    await conn.query('UPDATE orders SET amount_paid = amount_paid + ? WHERE id = ?', [amt, o.id]);
    await refreshOrderPayment(conn, o.id);
    await addCustomerEntry(conn, { userId: o.user_id, phone: o.phone, orderId: o.id, type: 'payment', credit: amt, method, note: note || `Payment for ${o.order_no}`, by });
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

export async function customerStats(userId: number) {
  const pool = getPool();
  if (!pool) return { orders: 0, active: 0, spent: 0 };
  const [[r]] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) orders, SUM(status IN ('pending','confirmed','processing','out_for_delivery')) active,
       COALESCE(SUM(CASE WHEN status <> 'cancelled' THEN total END),0) spent FROM orders WHERE user_id = ?`, [userId],
  );
  return { orders: Number(r.orders), active: Number(r.active ?? 0), spent: Number(r.spent) };
}
