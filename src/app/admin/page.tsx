import Link from 'next/link';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import { listOrders } from '@/lib/server/orders';
import { formatTk } from '@/lib/money';
import { PageTitle, StatTile } from '@/components/dashboard/DashboardShell';
import { DataView, fmtDate } from '@/components/dashboard/DataView';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { ButtonLink } from '@/components/ui/Button';

export const metadata = { title: 'Dashboard' };

export default async function AdminHome() {
  const pool = getPool()!;
  const [[[t]], [[m]], [[c]], [[d]], [[v]], [low], [days], recent] = await Promise.all([
    pool.query<RowDataPacket[]>("SELECT COUNT(*) n, COALESCE(SUM(total),0) s FROM orders WHERE created_at >= CURDATE() AND status <> 'cancelled'"),
    pool.query<RowDataPacket[]>("SELECT COUNT(*) n, COALESCE(SUM(total),0) s, SUM(status='pending') pending, SUM(status IN ('confirmed','processing','out_for_delivery')) active FROM orders WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) AND status <> 'cancelled'"),
    pool.query<RowDataPacket[]>("SELECT COUNT(*) n FROM users WHERE role = 'customer'"),
    pool.query<RowDataPacket[]>('SELECT COALESCE(SUM(debit) - SUM(credit),0) due FROM customer_ledger'),
    pool.query<RowDataPacket[]>('SELECT COALESCE(SUM(credit) - SUM(debit),0) payable FROM vendor_ledger'),
    pool.query<RowDataPacket[]>('SELECT p.id, p.name, v.label, v.stock, p.low_stock_at FROM product_variants v JOIN products p ON p.id = v.product_id WHERE p.is_active = 1 AND p.track_stock = 1 AND v.stock <= p.low_stock_at ORDER BY v.stock LIMIT 8'),
    pool.query<RowDataPacket[]>("SELECT DATE(created_at) d, COUNT(*) n, COALESCE(SUM(total),0) s FROM orders WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY) AND status <> 'cancelled' GROUP BY DATE(created_at) ORDER BY d"),
    listOrders({ limit: 8 }),
  ]);
  const series = lastDays(14).map((day) => {
    const key = day.toISOString().slice(0, 10);
    const row = days.find((r) => new Date(r.d).toISOString().slice(0, 10) === key);
    return { label: day.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), sales: Number(row?.s ?? 0), orders: Number(row?.n ?? 0) };
  });
  const max = Math.max(1, ...series.map((s) => s.sales));
  return (
    <>
      <PageTitle title="Dashboard" subtitle="Sales, orders and stock at a glance" actions={<><ButtonLink href="/admin/products/new" variant="brand">Add product</ButtonLink><ButtonLink href="/admin/orders?status=pending" variant="secondary">Pending orders</ButtonLink></>} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Today's sales" value={formatTk(Number(t.s))} hint={`${t.n} orders today`} />
        <StatTile label="Last 30 days" value={formatTk(Number(m.s))} hint={`${m.n} orders`} tone="green" />
        <StatTile label="Customer dues" value={formatTk(Math.max(0, Number(d.due)))} hint={`${c.n} customers`} tone="red" />
        <StatTile label="Payable to vendors" value={formatTk(Math.max(0, Number(v.payable)))} hint={`${m.pending ?? 0} pending · ${m.active ?? 0} active orders`} tone="brown" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="card p-5" aria-labelledby="chart-h">
          <h2 id="chart-h" className="font-extrabold">Sales — last 14 days</h2>
          <div className="mt-4 flex h-48 items-end gap-1.5" role="img" aria-label={`Daily sales for the last 14 days, highest ${formatTk(max)}`}>
            {series.map((s) => (
              <div key={s.label} className="group flex flex-1 flex-col items-center gap-1">
                <span className="text-[10px] font-semibold text-muted opacity-0 group-hover:opacity-100">{s.orders ? formatTk(s.sales) : ''}</span>
                <span className="w-full rounded-t-md bg-gradient-to-t from-chili-500 to-tangerine-400" style={{ height: `${Math.max(2, (s.sales / max) * 150)}px`, opacity: s.sales ? 1 : 0.25 }} />
                <span className="text-[10px] text-muted">{s.label.split(' ')[0]}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card p-5" aria-labelledby="low-h">
          <div className="flex items-center justify-between"><h2 id="low-h" className="font-extrabold">Low stock</h2><Link href="/admin/inventory?low=1" className="text-sm font-semibold text-chili-600 hover:underline">Inventory →</Link></div>
          {low.length ? (
            <ul className="mt-3 divide-y divide-line/10 text-sm">
              {low.map((r) => (<li key={`${r.id}-${r.label}`} className="flex justify-between gap-2 py-2"><span className="min-w-0 truncate">{r.name} <span className="text-muted">· {r.label}</span></span><b className={r.stock <= 0 ? 'text-chili-600' : 'text-tangerine-600'}>{r.stock}</b></li>))}
            </ul>
          ) : <p className="mt-3 text-sm text-muted">All products are above their low-stock level.</p>}
        </section>
      </div>
      <section className="mt-6" aria-labelledby="ro-h">
        <div className="mb-3 flex items-center justify-between"><h2 id="ro-h" className="text-lg font-extrabold">Latest orders</h2><Link href="/admin/orders" className="text-sm font-semibold text-chili-600 hover:underline">All orders →</Link></div>
        <DataView rows={recent.items} rowKey={(o) => o.orderNo} rowHref={(o) => `/admin/orders/${o.orderNo}`} caption="Latest orders"
          columns={[
            { header: 'Order', cell: (o) => o.orderNo, primary: true },
            { header: 'Customer', cell: (o) => o.restaurantName },
            { header: 'Area', cell: (o) => o.area },
            { header: 'Date', cell: (o) => fmtDate(o.createdAt) },
            { header: 'Status', cell: (o) => <StatusBadge status={o.status} /> },
            { header: 'Total', cell: (o) => formatTk(o.total), align: 'right' },
          ]} />
      </section>
    </>
  );
}

/** The last n calendar days, oldest first (computed on the server per request). */
function lastDays(n: number) {
  const today = new Date();
  return Array.from({ length: n }, (_, k) => new Date(today.getTime() - (n - 1 - k) * 864e5));
}
