import { requireDelivery } from '@/lib/server/auth';
import { listOrders } from '@/lib/server/orders';
import { formatTk } from '@/lib/money';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { DataView, Pager, fmtDate } from '@/components/dashboard/DataView';

export const metadata = { title: 'Delivered' };
export default async function History({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const me = await requireDelivery('/delivery/history');
  const page = Number((await searchParams).page) || 1;
  const res = await listOrders({ assignedTo: me.id, status: 'delivered', page, limit: 20 });
  return (
    <>
      <PageTitle title="Delivered orders" subtitle={`${res.total} orders`} />
      <DataView rows={res.items} rowKey={(o) => o.orderNo} rowHref={(o) => `/delivery/orders/${o.orderNo}`} caption="Delivered orders"
        columns={[{ header: 'Order', cell: (o) => o.orderNo, primary: true }, { header: 'Restaurant', cell: (o) => o.restaurantName }, { header: 'Area', cell: (o) => o.area }, { header: 'Placed', cell: (o) => fmtDate(o.createdAt) }, { header: 'Payment', cell: (o) => o.paymentStatus }, { header: 'Total', cell: (o) => formatTk(o.total), align: 'right' }]} />
      <Pager page={res.page} totalPages={res.totalPages} href={(p) => `/delivery/history?page=${p}`} />
    </>
  );
}
