import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/server/auth';
import { getOrder } from '@/lib/server/orders';
import { getVariantsBySku } from '@/lib/catalog/repository';
import { toCartLineServer } from '@/features/account/reorder';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { OrderDetailView } from '@/components/orders/OrderDetailView';
import { OrderTimeline } from '@/components/orders/OrderTimeline';
import { ReorderButton } from '@/components/orders/ReorderButton';
import { CancelOrderButton } from '@/components/orders/CancelOrderButton';
import { ButtonLink } from '@/components/ui/Button';

export default async function MyOrder({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const user = await requireUser(`/account/orders/${orderNo}`);
  const order = await getOrder(orderNo, { userId: user.id });
  if (!order) notFound();
  const lookup = await getVariantsBySku(order.items.map((i) => i.sku));
  const reorder = order.items.flatMap((i) => { const hit = lookup.get(i.sku); return hit && hit.product.inStock ? [toCartLineServer(hit.product, hit.variant, i.qty)] : []; });
  return (
    <>
      <PageTitle title={`Order ${order.orderNo}`} actions={<>
        <ReorderButton lines={reorder} />
        <ButtonLink href={`/invoice/${order.orderNo}`} variant="ghost" target="_blank">Invoice</ButtonLink>
        {order.status === 'pending' && <CancelOrderButton orderNo={order.orderNo} />}
      </>} />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <OrderDetailView order={order} />
        <aside className="card h-fit p-5"><h2 className="mb-4 font-extrabold">Order status</h2><OrderTimeline status={order.status} log={order.log} /></aside>
      </div>
    </>
  );
}
