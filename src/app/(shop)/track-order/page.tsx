import type { Metadata } from 'next';
import { headers } from 'next/headers';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import { normalizePhone } from '@/lib/server/auth';
import { rateLimit } from '@/lib/server/rate-limit';
import { PageHeader } from '@/components/shared/PageHeader';
import { OrderTimeline } from '@/components/orders/OrderTimeline';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { formatTk } from '@/lib/money';
import { isStatus } from '@/features/orders/status';
import { inputClass } from '@/components/ui/Field';

export const metadata: Metadata = { title: 'Track your order', description: 'Check the delivery status of your RestaurantBazar order with your order number and mobile number.', alternates: { canonical: '/track-order' } };

type SP = Promise<{ order?: string; phone?: string }>;

async function lookup(orderNo: string, phone: string) {
  const pool = getPool();
  if (!pool) return { error: 'Order tracking is not available yet.' };
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (!rateLimit(`track:${ip}`, 30, 15 * 60_000).ok) return { error: 'Too many lookups. Please try again in a few minutes.' };
  const [rows] = await pool.query<RowDataPacket[]>('SELECT id, order_no, status, total, created_at, area, delivery_slot FROM orders WHERE order_no = ? AND phone = ? LIMIT 1', [orderNo.trim().toUpperCase(), normalizePhone(phone)]);
  const o = rows[0];
  if (!o) return { error: 'No order found with this order number and mobile number.' };
  const [log] = await pool.query<RowDataPacket[]>('SELECT status, note, created_at FROM order_status_log WHERE order_id = ? ORDER BY created_at, id', [o.id]);
  return {
    order: { orderNo: o.order_no as string, status: isStatus(o.status) ? o.status : 'pending', total: o.total as number, createdAt: new Date(o.created_at).toISOString(), area: o.area as string },
    log: log.map((l) => ({ status: isStatus(l.status) ? l.status : 'pending', note: l.note as string, createdAt: new Date(l.created_at).toISOString() })),
  };
}

export default async function TrackOrderPage({ searchParams }: { searchParams: SP }) {
  const { order, phone } = await searchParams;
  const result = order && phone ? await lookup(order.slice(0, 30), phone.slice(0, 20)) : null;
  return (
    <>
      <PageHeader title="Track your order" titleBn="অর্ডার ট্র্যাক করুন" />
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <form method="get" className="card h-fit space-y-4 p-5">
          <p className="text-sm text-muted">Enter the order number from your confirmation and the mobile number used for the order.</p>
          <div>
            <label htmlFor="order" className="mb-1 block text-sm font-semibold text-ink">Order number</label>
            <input id="order" name="order" required defaultValue={order} placeholder="RB-261219-ABCDE" className={`${inputClass} uppercase`} maxLength={30} />
          </div>
          <div>
            <label htmlFor="phone" className="mb-1 block text-sm font-semibold text-ink">Mobile number</label>
            <input id="phone" name="phone" required defaultValue={phone} inputMode="tel" placeholder="01XXXXXXXXX" className={inputClass} maxLength={20} />
          </div>
          <button type="submit" className="h-11 w-full rounded-xl bg-gradient-to-r from-chili-500 to-tangerine-500 font-semibold text-white">Track order</button>
        </form>
        <div>
          {result && 'error' in result && <p role="alert" className="card p-5 text-sm text-chili-700 dark:text-chili-400">{result.error}</p>}
          {result && 'order' in result && result.order && (
            <div className="card space-y-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><p className="text-xs text-muted">Order</p><p className="text-xl font-extrabold text-ink">{result.order.orderNo}</p></div>
                <StatusBadge status={result.order.status} />
              </div>
              <p className="text-sm text-muted">Placed {new Date(result.order.createdAt).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', dateStyle: 'medium', timeStyle: 'short' })} · {result.order.area} · {formatTk(result.order.total)}</p>
              <OrderTimeline status={result.order.status} log={result.log} />
            </div>
          )}
          {!result && <div className="card grid h-full min-h-48 place-items-center p-8 text-center text-sm text-muted">Your order status will appear here.</div>}
        </div>
      </div>
    </>
  );
}
