import Link from 'next/link';
import { requireUser } from '@/lib/server/auth';
import { listOrders } from '@/lib/server/orders';
import { formatTk } from '@/lib/money';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { DataView, Pager, fmtDate, qs } from '@/components/dashboard/DataView';
import { StatusBadge } from '@/components/dashboard/StatusBadge';

export const metadata = { title: 'My orders' };
const TABS = [['', 'All'], ['active', 'Active'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled']] as const;

export default async function MyOrders({ searchParams }: { searchParams: Promise<{ status?: string; page?: string; q?: string }> }) {
  const user = await requireUser('/account/orders');
  const sp = await searchParams;
  const res = await listOrders({ userId: user.id, status: sp.status, q: sp.q, page: Number(sp.page) || 1, limit: 15 });
  return (
    <>
      <PageTitle title="My orders" subtitle={`${res.total} orders`} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {TABS.map(([v, l]) => (
          <Link key={v} href={`/account/orders${qs({ status: v, q: sp.q })}`} aria-current={(sp.status ?? '') === v ? 'page' : undefined}
            className="rounded-full border border-line/15 bg-surface px-3 py-1.5 text-sm font-medium aria-[current=page]:border-chili-500 aria-[current=page]:bg-chili-500 aria-[current=page]:text-white">{l}</Link>
        ))}
        <form className="ml-auto" method="get">
          {sp.status && <input type="hidden" name="status" value={sp.status} />}
          <label className="sr-only" htmlFor="oq">Search orders</label>
          <input id="oq" name="q" defaultValue={sp.q} placeholder="Search order number" className="h-10 rounded-xl border border-line/15 bg-surface px-3 text-sm" />
        </form>
      </div>
      <DataView rows={res.items} rowKey={(o) => o.orderNo} rowHref={(o) => `/account/orders/${o.orderNo}`} caption="My orders"
        columns={[
          { header: 'Order', cell: (o) => o.orderNo, primary: true },
          { header: 'Date', cell: (o) => fmtDate(o.createdAt) },
          { header: 'Items', cell: (o) => o.itemCount },
          { header: 'Status', cell: (o) => <StatusBadge status={o.status} /> },
          { header: 'Payment', cell: (o) => <span className="capitalize">{o.paymentStatus}</span> },
          { header: 'Total', cell: (o) => formatTk(o.total), align: 'right' },
        ]} />
      <Pager page={res.page} totalPages={res.totalPages} href={(p) => `/account/orders${qs({ status: sp.status, q: sp.q, page: p })}`} />
    </>
  );
}
