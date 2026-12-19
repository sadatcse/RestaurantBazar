import { createHash } from 'node:crypto';
import type { NextRequest } from 'next/server';
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { orderBodySchema, deliveryFeeFor } from '@/features/checkout/schema';
import { getVariantsBySku } from '@/lib/catalog/repository';
import { getPool } from '@/lib/server/db';
import { AppError, handle, ok } from '@/lib/server/errors';

export const dynamic = 'force-dynamic';

function orderNo() {
  const d = new Date();
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  return `RB-${ymd}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

export const POST = handle(async (req: NextRequest) => {
  const key = req.headers.get('idempotency-key')?.trim() ?? '';
  if (!/^[A-Za-z0-9-]{8,64}$/.test(key)) throw new AppError(400, 'IDEMPOTENCY_KEY_REQUIRED', 'Missing Idempotency-Key header');

  const raw = await req.json().catch(() => {
    throw new AppError(400, 'INVALID_JSON', 'Body must be JSON');
  });
  const body = orderBodySchema.parse(raw);
  const requestHash = createHash('sha256').update(JSON.stringify(body)).digest('hex');

  // Price every line on the server from the catalog; client prices are ignored.
  const lookup = await getVariantsBySku(body.items.map((i) => i.sku));
  const lines = body.items.map((i) => {
    const hit = lookup.get(i.sku);
    if (!hit) throw new AppError(422, 'UNKNOWN_ITEM', `Item ${i.sku} is no longer available`);
    if (!hit.product.inStock) throw new AppError(422, 'OUT_OF_STOCK', `${hit.product.name} is out of stock`);
    return { ...i, product: hit.product, variant: hit.variant, lineTotal: hit.variant.price * i.qty };
  });
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const deliveryFee = deliveryFeeFor(subtotal);
  const total = subtotal + deliveryFee;

  const pool = getPool();
  if (!pool) {
    // Demo mode: database not configured yet, nothing is stored.
    return ok({ orderNo: orderNo(), subtotal, deliveryFee, total, status: 'pending', demo: true }, { status: 201 });
  }

  const [existing] = await pool.query<RowDataPacket[]>(
    'SELECT order_no, request_hash, subtotal, delivery_fee, total, status FROM orders WHERE idempotency_key = ? LIMIT 1',
    [key],
  );
  if (existing[0]) {
    if (existing[0].request_hash !== requestHash) throw new AppError(422, 'IDEMPOTENCY_KEY_REUSED', 'This key was used for a different order');
    const e = existing[0];
    return ok({ orderNo: e.order_no, subtotal: e.subtotal, deliveryFee: e.delivery_fee, total: e.total, status: e.status, replayed: true });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const no = orderNo();
    const [res] = await conn.query<ResultSetHeader>(
      `INSERT INTO orders (order_no, idempotency_key, request_hash, restaurant_name, contact_name, phone, area, address, delivery_slot, note, payment_method, subtotal, delivery_fee, total)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [no, key, requestHash, body.restaurantName, body.contactName, body.phone, body.area, body.address, body.deliverySlot, body.note, body.paymentMethod, subtotal, deliveryFee, total],
    );
    for (const l of lines) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, sku, name, variant_label, qty, unit_price, line_total) VALUES (?,?,?,?,?,?,?,?)',
        [res.insertId, l.product.id, l.sku, l.product.name, l.variant.label, l.qty, l.variant.price, l.lineTotal],
      );
    }
    await conn.commit();
    return ok({ orderNo: no, subtotal, deliveryFee, total, status: 'pending' }, { status: 201 });
  } catch (err) {
    await conn.rollback();
    // A concurrent request with the same key won the race.
    if ((err as { code?: string }).code === 'ER_DUP_ENTRY') throw new AppError(409, 'ORDER_IN_PROGRESS', 'This order is already being placed');
    throw err;
  } finally {
    conn.release();
  }
});
