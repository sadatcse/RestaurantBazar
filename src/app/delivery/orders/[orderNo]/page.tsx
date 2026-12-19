import { notFound } from 'next/navigation';
import { requireDelivery } from '@/lib/server/auth';
import { getOrder } from '@/lib/server/orders';
import { completeDeliveryAction, startDeliveryAction } from '@/features/delivery/actions';
import { formatTk } from '@/lib/money';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { OrderDetailView } from '@/components/orders/OrderDetailView';
import { ActionForm } from '@/components/admin/ActionForm';
import { ButtonLink } from '@/components/ui/Button';
import { inputClass } from '@/components/ui/Field';

export default async function DeliveryOrder({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const me = await requireDelivery(`/delivery/orders/${orderNo}`);
  const order = await getOrder(orderNo, { assignedTo: me.id });
  if (!order) notFound();
  const outstanding = Math.max(0, order.total - order.amountPaid);
  const open = ['confirmed', 'processing', 'out_for_delivery'].includes(order.status);
  return (
    <>
      <PageTitle title={`Order ${order.orderNo}`} subtitle={`${order.restaurantName} · ${order.area}`} actions={<><ButtonLink href={`tel:${order.phone}`} variant="secondary">Call customer</ButtonLink><ButtonLink href={`/invoice/${order.orderNo}`} variant="ghost" target="_blank">Invoice</ButtonLink></>} />
      {order.status === 'delivered' && (
        <p role="status" className="mb-4 rounded-2xl bg-leaf-50 p-4 text-sm font-semibold text-leaf-600 dark:bg-leaf-500/15">
          Delivered. Paid {formatTk(order.amountPaid)}{outstanding > 0 ? ` · ${formatTk(outstanding)} kept as due on the customer’s account` : ' · fully paid'}.
        </p>
      )}
      <div className="grid gap-6 2xl:grid-cols-[1fr_380px]">
        <OrderDetailView order={order} />
        {open && (
          <aside className="space-y-4">
            {order.status !== 'out_for_delivery' && (
              <section className="card p-5"><h2 className="mb-3 font-extrabold">Start delivery</h2>
                <ActionForm action={startDeliveryAction} submit="I’m on the way" variant="secondary"><input type="hidden" name="orderNo" value={order.orderNo} /></ActionForm>
              </section>
            )}
            <section className="card p-5">
              <h2 className="mb-1 font-extrabold">Hand over & collect</h2>
              <p className="mb-3 text-sm text-muted">Amount to collect: <b className="text-ink">{formatTk(outstanding)}</b>. If the customer pays less, the rest is kept as due on their account.</p>
              <ActionForm action={completeDeliveryAction} submit="Mark delivered" variant="brand">
                <input type="hidden" name="orderNo" value={order.orderNo} />
                <label className="block text-sm font-semibold">Collected (৳)<input name="collected" type="number" min={0} step="1" defaultValue={outstanding / 100} className={`${inputClass} mt-1 text-lg font-bold`} /></label>
                <label className="block text-sm font-semibold">Paid by<select name="method" className={`${inputClass} mt-1`}><option value="cash">Cash</option><option value="bkash">bKash</option><option value="nagad">Nagad</option></select></label>
                <label className="block text-sm font-semibold">Note<input name="note" placeholder="e.g. will pay due on Friday" className={`${inputClass} mt-1`} /></label>
              </ActionForm>
            </section>
          </aside>
        )}
      </div>
    </>
  );
}
