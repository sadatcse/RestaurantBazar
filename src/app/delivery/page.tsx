import Link from 'next/link';
import type { RowDataPacket } from 'mysql2/promise';
import { requireDelivery } from '@/lib/server/auth';
import { getPool } from '@/lib/server/db';
import { listOrders } from '@/lib/server/orders';
import { formatTk } from '@/lib/money';
import { SLOT_LABEL } from '@/features/orders/status';
import { PageTitle, StatTile } from '@/components/dashboard/DashboardShell';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { PhoneIcon, PinIcon } from '@/components/ui/icons';

export default async function DeliveryHome() {
  const me = await requireDelivery();
  const pool = getPool()!;
  const [active, [[today]]] = await Promise.all([
    listOrders({ assignedTo: me.id, status: 'active', sort: 'oldest', limit: 50 }),
    pool.query<RowDataPacket[]>(`SELECT (SELECT COUNT(*) FROM orders WHERE assigned_to = ? AND status = 'delivered' AND delivered_at >= CURDATE()) done,
      (SELECT COALESCE(SUM(credit),0) FROM customer_ledger WHERE created_by = ? AND entry_type = 'payment' AND created_at >= CURDATE()) cash`, [me.id, me.id]),
  ]);
  const toCollect = active.items.reduce((s, o) => s + Math.max(0, o.total - o.amountPaid), 0);
  return (
    <>
      <PageTitle title={`Hi ${me.name.split(' ')[0]}`} subtitle="Your assigned orders, oldest first" />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="To deliver" value={String(active.total)} />
        <StatTile label="To collect" value={formatTk(toCollect)} tone="brown" />
        <StatTile label="Delivered today" value={String(today.done)} tone="green" />
        <StatTile label="Cash collected today" value={formatTk(Number(today.cash))} tone="yellow" hint="Hand over to the office" />
      </div>
      {active.items.length ? (
        <ul className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {active.items.map((o) => (
            <li key={o.orderNo} className="card relative space-y-2 p-4">
              <div className="flex items-center justify-between gap-2"><Link href={`/delivery/orders/${o.orderNo}`} className="font-bold text-ink after:absolute after:inset-0">{o.orderNo}</Link><StatusBadge status={o.status} /></div>
              <p className="font-semibold">{o.restaurantName}</p>
              <p className="flex items-start gap-1.5 text-sm text-muted"><PinIcon width={16} height={16} className="mt-0.5 shrink-0" />{o.address}, {o.area}</p>
              <p className="text-sm">{SLOT_LABEL[o.deliverySlot] ?? o.deliverySlot} · {o.itemCount} items</p>
              <div className="flex items-center justify-between pt-1">
                <a href={`tel:${o.phone}`} className="relative z-10 inline-flex items-center gap-1 rounded-lg bg-leaf-50 px-2.5 py-1.5 text-sm font-semibold text-leaf-600 dark:bg-leaf-500/15"><PhoneIcon width={16} height={16} /> Call</a>
                <b className="text-ink">Collect {formatTk(Math.max(0, o.total - o.amountPaid))}</b>
              </div>
            </li>
          ))}
        </ul>
      ) : <div className="card p-10 text-center text-sm text-muted">No orders assigned to you right now.</div>}
    </>
  );
}
