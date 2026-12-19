import Link from 'next/link';
import { requireUser } from '@/lib/server/auth';
import { customerStats, listOrders } from '@/lib/server/orders';
import { customerBalance } from '@/lib/server/ledger';
import { getPool } from '@/lib/server/db';
import { formatTk } from '@/lib/money';
import { PageTitle, StatTile } from '@/components/dashboard/DashboardShell';
import { DataView, fmtDate } from '@/components/dashboard/DataView';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { ButtonLink } from '@/components/ui/Button';
import type { RowDataPacket } from 'mysql2/promise';

export default async function AccountHome() {
  const user = await requireUser();
  const pool = getPool()!;
  const [stats, recent, due, [[limit]]] = await Promise.all([
    customerStats(user.id), listOrders({ userId: user.id, limit: 5 }), customerBalance(pool, user.phone),
    pool.query<RowDataPacket[]>('SELECT credit_limit FROM users WHERE id = ?', [user.id]),
  ]);
  return (
    <>
      <PageTitle title={`Welcome, ${user.name.split(' ')[0]}`} subtitle={user.restaurantName} actions={<ButtonLink href="/products" variant="brand">Order supplies</ButtonLink>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Total orders" value={String(stats.orders)} />
        <StatTile label="Active orders" value={String(stats.active)} hint={stats.active ? 'On the way' : undefined} tone="green" />
        <StatTile label="Total purchases" value={formatTk(stats.spent)} tone="brown" />
        <StatTile label="Due balance" value={formatTk(Math.max(0, due))} hint={Number(limit.credit_limit) ? `Credit limit ${formatTk(Number(limit.credit_limit))}` : due < 0 ? `Advance ${formatTk(-due)}` : undefined} tone={due > 0 ? 'red' : 'yellow'} />
      </div>
      <section className="mt-8" aria-labelledby="recent-h">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="recent-h" className="text-lg font-extrabold">Recent orders</h2>
          <Link href="/account/orders" className="text-sm font-semibold text-chili-600 hover:underline">All orders →</Link>
        </div>
        <DataView rows={recent.items} rowKey={(o) => o.orderNo} rowHref={(o) => `/account/orders/${o.orderNo}`} caption="Recent orders"
          empty={<>No orders yet. <Link href="/products" className="font-semibold text-chili-600 underline">Start shopping</Link></>}
          columns={[
            { header: 'Order', cell: (o) => o.orderNo, primary: true },
            { header: 'Date', cell: (o) => fmtDate(o.createdAt) },
            { header: 'Items', cell: (o) => o.itemCount },
            { header: 'Status', cell: (o) => <StatusBadge status={o.status} /> },
            { header: 'Total', cell: (o) => formatTk(o.total), align: 'right' },
          ]} />
      </section>
      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-extrabold">Delivery address</h2>
          <p className="mt-2 text-sm">{user.address || '—'}<br />{user.area}</p>
          <Link href="/account/profile" className="mt-3 inline-block text-sm font-semibold text-chili-600 hover:underline">Edit profile</Link>
        </div>
        <div className="card p-5">
          <h2 className="font-extrabold">Need help?</h2>
          <p className="mt-2 text-sm text-muted">Track any order with its number, or chat with us on WhatsApp from the shop.</p>
          <Link href="/track-order" className="mt-3 inline-block text-sm font-semibold text-chili-600 hover:underline">Track an order</Link>
        </div>
      </section>
    </>
  );
}
