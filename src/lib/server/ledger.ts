import 'server-only';
import type { Pool, PoolConnection, RowDataPacket } from 'mysql2/promise';

type Q = Pool | PoolConnection;

/** Customer due = charges - payments (positive means the customer owes us). */
export async function customerBalance(q: Q, phone: string) {
  const [[r]] = await q.query<RowDataPacket[]>('SELECT COALESCE(SUM(debit),0) d, COALESCE(SUM(credit),0) c FROM customer_ledger WHERE phone = ?', [phone]);
  return Number(r.d) - Number(r.c);
}

export async function addCustomerEntry(q: Q, e: { userId: number | null; phone: string; orderId?: number | null; type: 'charge' | 'payment' | 'adjustment'; debit?: number; credit?: number; method?: string; note?: string; by?: number | null }) {
  await q.query(
    'INSERT INTO customer_ledger (user_id, phone, order_id, entry_type, debit, credit, method, note, created_by) VALUES (?,?,?,?,?,?,?,?,?)',
    [e.userId, e.phone, e.orderId ?? null, e.type, Math.max(0, Math.round(e.debit ?? 0)), Math.max(0, Math.round(e.credit ?? 0)), e.method ?? '', (e.note ?? '').slice(0, 255), e.by ?? null],
  );
}

/** Vendor payable = bills - payments (positive means we owe the vendor). */
export async function vendorBalance(q: Q, vendorId: number) {
  const [[r]] = await q.query<RowDataPacket[]>('SELECT COALESCE(SUM(credit),0) c, COALESCE(SUM(debit),0) d FROM vendor_ledger WHERE vendor_id = ?', [vendorId]);
  return Number(r.c) - Number(r.d);
}

export async function addVendorEntry(q: Q, e: { vendorId: number; purchaseId?: number | null; type: 'bill' | 'payment' | 'adjustment'; debit?: number; credit?: number; method?: string; note?: string; by?: number | null }) {
  await q.query(
    'INSERT INTO vendor_ledger (vendor_id, purchase_id, entry_type, debit, credit, method, note, created_by) VALUES (?,?,?,?,?,?,?,?)',
    [e.vendorId, e.purchaseId ?? null, e.type, Math.max(0, Math.round(e.debit ?? 0)), Math.max(0, Math.round(e.credit ?? 0)), e.method ?? '', (e.note ?? '').slice(0, 255), e.by ?? null],
  );
}

/** Recomputes an order's payment status from its amount paid. */
export async function refreshOrderPayment(q: Q, orderId: number) {
  await q.query(
    `UPDATE orders SET payment_status = CASE WHEN amount_paid >= total THEN 'paid' WHEN amount_paid > 0 THEN 'partial' ELSE 'unpaid' END WHERE id = ?`,
    [orderId],
  );
}
