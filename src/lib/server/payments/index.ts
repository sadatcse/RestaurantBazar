import 'server-only';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '../db';
import { getSettings } from '../settings';
import { addCustomerEntry, refreshOrderPayment } from '../ledger';
import { bkashCreate } from './bkash';
import { sslcommerzInit } from './sslcommerz';

export interface PayableOrder { id: number; orderNo: string; total: number; contactName: string; phone: string; address: string; area: string; userId: number | null; email?: string | null }

export class PaymentError extends Error {}

/** Starts an online payment and returns the gateway page to send the customer to. */
export async function startOnlinePayment(method: string, order: PayableOrder, siteUrl: string): Promise<string> {
  const pool = getPool();
  if (!pool) throw new PaymentError('Database not connected');
  const s = await getSettings();
  const tranId = `${order.orderNo}-${Date.now().toString(36).toUpperCase()}`;
  await pool.query('INSERT INTO payments (order_id, gateway, tran_id, amount) VALUES (?,?,?,?)', [order.id, method, tranId, order.total]);
  if (method === 'sslcommerz') {
    if (!s.payments.sslcommerz.enabled || !s.payments.sslcommerz.storeId) throw new PaymentError('SSLCommerz is not set up');
    return sslcommerzInit(s.payments.sslcommerz, { tranId, order, siteUrl });
  }
  if (method === 'bkash') {
    if (!s.payments.bkash.enabled || !s.payments.bkash.appKey) throw new PaymentError('bKash is not set up');
    const { url, paymentId } = await bkashCreate(s.payments.bkash, { tranId, order, siteUrl });
    await pool.query('UPDATE payments SET gateway_ref = ? WHERE tran_id = ?', [paymentId, tranId]);
    return url;
  }
  if (method === 'nagad') throw new PaymentError('Nagad online payment will be enabled after the Nagad merchant integration is approved. Please choose another method.');
  throw new PaymentError('Unknown payment method');
}

/** Marks a payment successful (idempotent) and credits the order and the customer ledger. */
export async function completePayment(tranId: string, gatewayRef: string, amount: number, raw: unknown) {
  const pool = getPool();
  if (!pool) return false;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query<RowDataPacket[]>('SELECT p.*, o.phone, o.user_id, o.total FROM payments p JOIN orders o ON o.id = p.order_id WHERE p.tran_id = ? FOR UPDATE', [tranId]);
    const p = rows[0];
    if (!p) { await conn.rollback(); return false; }
    if (p.status === 'success') { await conn.commit(); return true; }
    if (amount < p.amount) throw new PaymentError('Paid amount is less than the order total');
    await conn.query("UPDATE payments SET status = 'success', gateway_ref = ?, raw = ? WHERE id = ?", [gatewayRef || p.gateway_ref, JSON.stringify(raw).slice(0, 60000), p.id]);
    await conn.query('UPDATE orders SET amount_paid = LEAST(total, amount_paid + ?) WHERE id = ?', [p.amount, p.order_id]);
    await refreshOrderPayment(conn, p.order_id);
    await addCustomerEntry(conn, { userId: p.user_id, phone: p.phone, orderId: p.order_id, type: 'payment', credit: p.amount, method: p.gateway, note: `Online payment ${gatewayRef}` });
    await conn.query("INSERT INTO order_status_log (order_id, status, note) SELECT id, status, ? FROM orders WHERE id = ?", [`Paid online via ${p.gateway}`, p.order_id]);
    await conn.commit();
    return true;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

export async function failPayment(tranId: string, status: 'failed' | 'cancelled', raw: unknown) {
  const pool = getPool();
  if (!pool) return;
  await pool.query("UPDATE payments SET status = ?, raw = ? WHERE tran_id = ? AND status = 'initiated'", [status, JSON.stringify(raw).slice(0, 60000), tranId]);
}

export async function orderNoForTran(tranId: string) {
  const pool = getPool();
  if (!pool) return null;
  const [rows] = await pool.query<RowDataPacket[]>('SELECT o.order_no FROM payments p JOIN orders o ON o.id = p.order_id WHERE p.tran_id = ?', [tranId]);
  return (rows[0]?.order_no as string | undefined) ?? null;
}
