import Link from 'next/link';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import { listOrders } from '@/lib/server/orders';
import { listDeliveryAreas } from '@/lib/server/settings';
import { flattenTree, getCategoryTree } from '@/lib/catalog/repository';
import { parseOrderFilters, filterKeys, type SP } from '@/features/admin/orderFilters';
import { ORDER_STATUSES, STATUS_LABEL } from '@/features/orders/status';
import { PAYMENT_LABEL, PAYMENT_METHODS } from '@/lib/settings/defaults';
import { formatTk } from '@/lib/money';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { DataView, Pager, fmtDate, qs } from '@/components/dashboard/DataView';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { PaymentBadge } from '@/components/orders/OrderDetailView';
import { buttonClass } from '@/components/ui/Button';

export const metadata = { title: 'Orders' };

export default async function AdminOrders({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const f = parseOrderFilters(sp);
  const pool = getPool()!;
  const [res, areas, tree, [staff], [counts]] = await Promise.all([
    listOrders({ ...f, limit: 25 }), listDeliveryAreas(true), getCategoryTree(),
    pool.query<RowDataPacket[]>("SELECT id, name FROM users WHERE role = 'delivery' ORDER BY name"),
    pool.query<RowDataPacket[]>('SELECT status, COUNT(*) n FROM orders GROUP BY status'),
  ]);
  const base = Object.fromEntries(filterKeys.map((k) => [k, (Array.isArray(sp[k]) ? sp[k]![0] : sp[k]) ?? undefined]));
  const count = (s: string) => Number(counts.find((c) => c.status === s)?.n ?? 0);
  const sel = 'h-10 w-full rounded-xl border border-line/15 bg-surface px-2 text-sm text-ink';
  const active = filterKeys.filter((k) => k !== 'sort' && k !== 'status' && base[k]).length;
  return (
    <>
      <PageTitle title="Orders" subtitle={`${res.total} orders · ${formatTk(res.sum)} total`} actions={<a href={`/api/admin/orders-export${qs(base)}`} download className={buttonClass('secondary')}>Export CSV</a>} />
      <nav aria-label="Order status" className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1">
        {[['', 'All'], ['active', 'Active'], ...ORDER_STATUSES.map((s) => [s, STATUS_LABEL[s]])].map(([v, l]) => (
          <Link key={v} href={`/admin/orders${qs({ ...base, status: v, page: undefined })}`} aria-current={(f.status ?? '') === v ? 'page' : undefined}
            className="shrink-0 rounded-full border border-line/15 bg-surface px-3 py-1.5 text-sm font-medium aria-[current=page]:border-chili-500 aria-[current=page]:bg-chili-500 aria-[current=page]:text-white">
            {l}{v && v !== 'active' ? ` (${count(v)})` : ''}
          </Link>
        ))}
      </nav>
      <details className="card mb-5 p-4" open={active > 0}>
        <summary className="cursor-pointer font-semibold text-ink">Filters {active > 0 && <span className="ml-1 rounded-full bg-chili-500 px-2 text-xs text-white">{active}</span>}</summary>
        <form method="get" className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-6">
          {f.status && <input type="hidden" name="status" value={f.status} />}
          <label className="text-xs font-semibold text-muted sm:col-span-2">Search<input name="q" defaultValue={f.q} placeholder="Order no, restaurant, phone, address" className={`${sel} mt-1 px-3`} /></label>
          <label className="text-xs font-semibold text-muted">From<input type="date" name="from" defaultValue={f.from} className={`${sel} mt-1`} /></label>
          <label className="text-xs font-semibold text-muted">To<input type="date" name="to" defaultValue={f.to} className={`${sel} mt-1`} /></label>
          <label className="text-xs font-semibold text-muted">Area<select name="area" defaultValue={f.area ?? ''} className={`${sel} mt-1`}><option value="">All areas</option>{areas.map((a) => <option key={a.id}>{a.name}</option>)}</select></label>
          <label className="text-xs font-semibold text-muted">Category<select name="category" defaultValue={f.category ?? ''} className={`${sel} mt-1`}><option value="">Any category</option>{flattenTree(tree).map((c) => <option key={c.id} value={c.slug}>{'— '.repeat(c.depth)}{c.name}</option>)}</select></label>
          <label className="text-xs font-semibold text-muted">Payment method<select name="pm" defaultValue={f.paymentMethod ?? ''} className={`${sel} mt-1`}><option value="">Any</option>{PAYMENT_METHODS.map((m) => <option key={m} value={m}>{PAYMENT_LABEL[m]}</option>)}</select></label>
          <label className="text-xs font-semibold text-muted">Payment status<select name="ps" defaultValue={f.paymentStatus ?? ''} className={`${sel} mt-1`}><option value="">Any</option><option value="unpaid">Unpaid</option><option value="partial">Partial (due)</option><option value="paid">Paid</option></select></label>
          <label className="text-xs font-semibold text-muted">Delivery person<select name="assigned" defaultValue={sp.assigned ? String(sp.assigned) : ''} className={`${sel} mt-1`}><option value="">Anyone</option><option value="none">Not assigned</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label className="text-xs font-semibold text-muted">Total from (৳)<input type="number" name="min" min={0} defaultValue={f.minTotal} className={`${sel} mt-1`} /></label>
          <label className="text-xs font-semibold text-muted">Total up to (৳)<input type="number" name="max" min={0} defaultValue={f.maxTotal} className={`${sel} mt-1`} /></label>
          <label className="text-xs font-semibold text-muted">Sort<select name="sort" defaultValue={f.sort} className={`${sel} mt-1`}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="total-desc">Highest total</option><option value="total-asc">Lowest total</option></select></label>
          <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-1">
            <button type="submit" className="h-10 flex-1 rounded-xl bg-chili-500 px-4 text-sm font-bold text-white hover:bg-chili-600">Apply</button>
            <Link href={`/admin/orders${qs({ status: f.status })}`} className="grid h-10 place-items-center rounded-xl border border-line/15 px-3 text-sm font-semibold hover:bg-surface-2">Reset</Link>
          </div>
        </form>
      </details>
      <DataView rows={res.items} rowKey={(o) => o.orderNo} rowHref={(o) => `/admin/orders/${o.orderNo}`} caption="Orders" empty="No orders match these filters."
        columns={[
          { header: 'Order', cell: (o) => o.orderNo, primary: true },
          { header: 'Customer', cell: (o) => <><span className="font-medium text-ink">{o.restaurantName}</span><span className="block text-xs text-muted">{o.phone}</span></> },
          { header: 'Area', cell: (o) => o.area },
          { header: 'Placed', cell: (o) => fmtDate(o.createdAt) },
          { header: 'Status', cell: (o) => <StatusBadge status={o.status} /> },
          { header: 'Payment', cell: (o) => <><PaymentBadge status={o.paymentStatus} /><span className="block text-xs text-muted">{o.paymentMethod}</span></> },
          { header: 'Delivery', cell: (o) => o.assignedName ?? <span className="text-muted">—</span> },
          { header: 'Total', cell: (o) => formatTk(o.total), align: 'right' },
        ]} />
      <Pager page={res.page} totalPages={res.totalPages} href={(p) => `/admin/orders${qs({ ...base, page: p })}`} />
    </>
  );
}
