import 'server-only';
import type { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';

export type StockReason = 'order' | 'order_cancel' | 'purchase' | 'adjustment';

/**
 * Changes a variant's stock inside the caller's transaction and records the movement.
 * A negative change only succeeds when enough stock is left (atomic check), unless allowNegative.
 */
export async function moveStock(conn: PoolConnection, variantId: number, change: number, reason: StockReason, opts: { refId?: number; note?: string; userId?: number | null; allowNegative?: boolean } = {}) {
  if (!change) return true;
  const guard = change < 0 && !opts.allowNegative ? ' AND stock >= ?' : '';
  const params: unknown[] = change < 0 && !opts.allowNegative ? [change, variantId, -change] : [change, variantId];
  const [res] = await conn.query<ResultSetHeader>(`UPDATE product_variants SET stock = stock + ? WHERE id = ?${guard}`, params);
  if (res.affectedRows !== 1) return false;
  const [[v]] = await conn.query<RowDataPacket[]>('SELECT stock FROM product_variants WHERE id = ?', [variantId]);
  await conn.query(
    'INSERT INTO inventory_movements (variant_id, change_qty, balance_after, reason, ref_id, note, created_by) VALUES (?,?,?,?,?,?,?)',
    [variantId, change, v.stock, reason, opts.refId ?? null, (opts.note ?? '').slice(0, 255), opts.userId ?? null],
  );
  return true;
}

/** Puts back the stock taken by an order (on cancellation). */
export async function restoreOrderStock(conn: PoolConnection, orderId: number, userId: number | null) {
  const [items] = await conn.query<RowDataPacket[]>('SELECT id, variant_id, qty FROM order_items WHERE order_id = ? AND stock_deducted = 1 AND variant_id IS NOT NULL', [orderId]);
  for (const i of items) {
    await moveStock(conn, i.variant_id, i.qty, 'order_cancel', { refId: orderId, userId, note: 'Order cancelled' });
    await conn.query('UPDATE order_items SET stock_deducted = 0 WHERE id = ?', [i.id]);
  }
}
