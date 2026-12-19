import { createHash } from 'node:crypto';
import type { NextRequest } from 'next/server';
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { orderBodySchema, deliveryFee } from '@/features/checkout/schema';
import { getVariantsBySku } from '@/lib/catalog/repository';
import { unitPriceFor } from '@/lib/catalog/types';
import { getPool } from '@/lib/server/db';
import { getCurrentUser, normalizePhone } from '@/lib/server/auth';
import { getPublicSettings, listDeliveryAreas } from '@/lib/server/settings';
import { moveStock } from '@/lib/server/inventory';
import { customerBalance } from '@/lib/server/ledger';
import { rateLimit } from '@/lib/server/rate-limit';
import { PaymentError, startOnlinePayment } from '@/lib/server/payments';
import { AppError, handle, ok } from '@/lib/server/errors';
import { formatTk } from '@/lib/money';
import { ONLINE_METHODS, type PaymentMethod } from '@/lib/settings/defaults';
import { revalidateTag } from 'next/cache';
import { CATALOG_TAG } from '@/lib/catalog/repository';
import { siteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

function orderNo() {
  const d = new Date();
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  return `RB-${ymd}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

export const POST = handle(async (req: NextRequest) => {
  const pool = getPool();
  if (!pool) throw new AppError(503, 'NO_DATABASE', 'Ordering is not available yet.');
  const key = req.headers.get('idempotency-key')?.trim() ?? '';
  if (!/^[A-Za-z0-9-]{8,64}$/.test(key)) throw new AppError(400, 'IDEMPOTENCY_KEY_REQUIRED', 'Missing Idempotency-Key header');
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  const rl = rateLimit(`orders:${ip}`, 20, 10 * 60_000);
  if (!rl.ok) throw new AppError(429, 'RATE_LIMITED', `Too many orders. Try again in ${rl.retryAfter} seconds.`);

  const raw = await req.json().catch(() => { throw new AppError(400, 'INVALID_JSON', 'Body must be JSON'); });
  const body = orderBodySchema.parse(raw);
  const phone = normalizePhone(body.phone);
  const requestHash = createHash('sha256').update(JSON.stringify(body)).digest('hex');

  // Replay: same key returns the same order.
  const [existing] = await pool.query<RowDataPacket[]>('SELECT order_no, request_hash, subtotal, delivery_fee, total, status FROM orders WHERE idempotency_key = ? LIMIT 1', [key]);
  if (existing[0]) {
    const e = existing[0];
    if (e.request_hash !== requestHash) throw new AppError(422, 'IDEMPOTENCY_KEY_REUSED', 'This key was used for a different order');
    return ok({ orderNo: e.order_no, subtotal: e.subtotal, deliveryFee: e.delivery_fee, total: e.total, status: e.status, replayed: true });
  }

  const [settings, areas, user] = await Promise.all([getPublicSettings(), listDeliveryAreas(false), getCurrentUser()]);
  const area = areas.find((a) => a.name === body.area);
  if (!area) throw new AppError(422, 'AREA_NOT_SERVED', 'Sorry, we do not deliver to this area yet.');
  const method = body.paymentMethod as PaymentMethod;
  if (!settings.paymentMethods.some((m) => m.id === method)) throw new AppError(422, 'PAYMENT_UNAVAILABLE', 'This payment method is not available.');

  // Price every line on the server from the catalog (with bulk tiers); client prices are ignored.
  const lookup = await getVariantsBySku(body.items.map((i) => i.sku));
  const lines = body.items.map((i) => {
    const hit = lookup.get(i.sku);
    if (!hit) throw new AppError(422, 'UNKNOWN_ITEM', `Item ${i.sku} is no longer available`);
    const { product: p, variant: v } = hit;
    if (!p.inStock) throw new AppError(422, 'OUT_OF_STOCK', `${p.name} is out of stock`);
    if (i.qty < p.minOrder) throw new AppError(422, 'MIN_ORDER', `${p.name}: minimum order is ${p.minOrder}`);
    if ((i.qty - p.minOrder) % Math.max(1, p.orderStep) !== 0) throw new AppError(422, 'ORDER_STEP', `${p.name} is sold in multiples of ${p.orderStep}`);
    if (p.maxOrder && i.qty > p.maxOrder) throw new AppError(422, 'MAX_ORDER', `${p.name}: maximum ${p.maxOrder} per order`);
    if (p.trackStock && v.stock < i.qty) throw new AppError(409, 'NOT_ENOUGH_STOCK', `${p.name} (${v.label}): only ${v.stock} left`);
    const unit = unitPriceFor(v, i.qty);
    return { ...i, product: p, variant: v, unit, lineTotal: unit * i.qty };
  });
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const minOrder = Math.max(settings.delivery.minOrder, area.minOrder);
  if (subtotal < minOrder) throw new AppError(422, 'BELOW_MINIMUM', `Minimum order for ${area.name} is ${formatTk(minOrder)}`);
  const fee = deliveryFee(subtotal, area.fee, settings.delivery.freeDeliveryFrom);
  const total = subtotal + fee;

  if (method === 'credit') {
    if (!user) throw new AppError(422, 'LOGIN_REQUIRED', 'Log in to your business account to pay later.');
    const [[u]] = await pool.query<RowDataPacket[]>('SELECT credit_limit FROM users WHERE id = ?', [user.id]);
    const due = await customerBalance(pool, user.phone);
    if (Number(u.credit_limit) <= 0) throw new AppError(422, 'NO_CREDIT', 'Pay later is available for approved business accounts. Please call us to apply.');
    if (due + total > Number(u.credit_limit)) throw new AppError(422, 'CREDIT_LIMIT', `This order is over your credit limit (${formatTk(Number(u.credit_limit))}; current due ${formatTk(due)}).`);
  }

  const conn = await pool.getConnection();
  let orderId = 0;
  const no = orderNo();
  try {
    await conn.beginTransaction();
    const [res] = await conn.query<ResultSetHeader>(
      `INSERT INTO orders (order_no, user_id, idempotency_key, request_hash, restaurant_name, contact_name, phone, area, address, delivery_slot, note, payment_method, subtotal, delivery_fee, total)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [no, user?.id ?? null, key, requestHash, body.restaurantName, body.contactName, phone, area.name, body.address, body.deliverySlot, body.note, method, subtotal, fee, total],
    );
    orderId = res.insertId;
    for (const l of lines) {
      let deducted = 0;
      if (l.product.trackStock && l.variant.id) {
        const okStock = await moveStock(conn, l.variant.id, -l.qty, 'order', { refId: orderId, userId: user?.id ?? null, note: no });
        if (!okStock) throw new AppError(409, 'NOT_ENOUGH_STOCK', `${l.product.name} (${l.variant.label}) just sold out. Please update your cart.`);
        deducted = 1;
      }
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, variant_id, sku, name, variant_label, qty, unit_price, line_total, stock_deducted) VALUES (?,?,?,?,?,?,?,?,?,?)',
        [orderId, l.product.id, l.variant.id ?? null, l.sku, l.product.name, l.variant.label, l.qty, l.unit, l.lineTotal, deducted],
      );
    }
    await conn.query('INSERT INTO order_status_log (order_id, status, note, changed_by) VALUES (?,?,?,?)', [orderId, 'pending', 'Order placed', user?.id ?? null]);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    if ((err as { code?: string }).code === 'ER_DUP_ENTRY') throw new AppError(409, 'ORDER_IN_PROGRESS', 'This order is already being placed');
    throw err;
  } finally {
    conn.release();
  }
  revalidateTag(CATALOG_TAG, { expire: 0 }); // stock changed

  let paymentUrl: string | undefined;
  let paymentError: string | undefined;
  if (ONLINE_METHODS.includes(method)) {
    try {
      paymentUrl = await startOnlinePayment(method, { id: orderId, orderNo: no, total, contactName: body.contactName, phone, address: body.address, area: area.name, userId: user?.id ?? null, email: user?.email }, siteUrl());
    } catch (e) {
      paymentError = e instanceof PaymentError ? e.message : 'Online payment could not be started. You can pay on delivery instead.';
      console.error(JSON.stringify({ level: 'error', where: 'payment-init', order: no, err: String(e) }));
    }
  }
  return ok({ orderNo: no, signedIn: !!user, subtotal, deliveryFee: fee, total, status: 'pending', paymentUrl, paymentError }, { status: 201 });
});
