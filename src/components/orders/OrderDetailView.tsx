import type { OrderDetail } from '@/lib/server/orders';
import { formatTk } from '@/lib/money';
import { PAYMENT_LABEL } from '@/lib/settings/defaults';
import { SLOT_LABEL } from '@/features/orders/status';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { fmtDate } from '@/components/dashboard/DataView';

export function PaymentBadge({ status }: { status: string }) {
  const tone = status === 'paid' ? 'bg-leaf-50 text-leaf-600 dark:bg-leaf-500/15' : status === 'partial' ? 'bg-primary-100 text-cocoa-700 dark:bg-primary-500/15 dark:text-primary-300' : 'bg-surface-2 text-muted';
  return <span className={`inline-flex rounded-lg px-2 py-0.5 text-xs font-semibold capitalize ${tone}`}>{status}</span>;
}

export function OrderDetailView({ order, showAdmin = false }: { order: OrderDetail; showAdmin?: boolean }) {
  const due = Math.max(0, order.total - order.amountPaid);
  return (
    <div className="space-y-6">
      <div className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div><p className="text-xs text-muted">Status</p><div className="mt-1"><StatusBadge status={order.status} /></div></div>
        <div><p className="text-xs text-muted">Placed</p><p className="mt-1 text-sm font-semibold text-ink">{fmtDate(order.createdAt)}</p></div>
        <div><p className="text-xs text-muted">Payment</p><p className="mt-1 text-sm font-semibold text-ink">{PAYMENT_LABEL[order.paymentMethod] ?? order.paymentMethod} <PaymentBadge status={order.paymentStatus} /></p></div>
        <div><p className="text-xs text-muted">Delivery</p><p className="mt-1 text-sm font-semibold text-ink">{SLOT_LABEL[order.deliverySlot] ?? order.deliverySlot}{order.assignedName ? ` · ${order.assignedName}` : ''}</p></div>
      </div>
      <div className="card overflow-hidden">
        <h2 className="border-b border-line/10 px-5 py-3 font-extrabold">Items</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-muted"><th scope="col" className="px-5 py-2">Product</th><th scope="col" className="px-3 py-2 text-right">Qty</th><th scope="col" className="px-3 py-2 text-right">Unit</th><th scope="col" className="px-5 py-2 text-right">Total</th></tr></thead>
            <tbody className="divide-y divide-line/10">
              {order.items.map((i) => (
                <tr key={i.sku}><td className="px-5 py-2.5"><b className="text-ink">{i.name}</b><span className="block text-xs text-muted">{i.variantLabel} · {i.sku}</span></td><td className="px-3 py-2.5 text-right tabular-nums">{i.qty}</td><td className="px-3 py-2.5 text-right tabular-nums">{formatTk(i.unitPrice)}</td><td className="px-5 py-2.5 text-right font-semibold tabular-nums text-ink">{formatTk(i.lineTotal)}</td></tr>
              ))}
            </tbody>
            <tfoot className="border-t border-line/10 text-sm">
              <tr><td colSpan={3} className="px-5 py-1.5 text-right text-muted">Subtotal</td><td className="px-5 py-1.5 text-right tabular-nums">{formatTk(order.subtotal)}</td></tr>
              <tr><td colSpan={3} className="px-5 py-1.5 text-right text-muted">Delivery</td><td className="px-5 py-1.5 text-right tabular-nums">{order.deliveryFee ? formatTk(order.deliveryFee) : 'Free'}</td></tr>
              <tr><td colSpan={3} className="px-5 py-1.5 text-right font-bold text-ink">Total</td><td className="px-5 py-1.5 text-right text-lg font-extrabold tabular-nums text-ink">{formatTk(order.total)}</td></tr>
              <tr><td colSpan={3} className="px-5 py-1.5 text-right text-muted">Paid</td><td className="px-5 py-1.5 text-right tabular-nums text-leaf-600">{formatTk(order.amountPaid)}</td></tr>
              {due > 0 && <tr><td colSpan={3} className="px-5 pb-3 pt-1.5 text-right font-semibold text-chili-600">Due</td><td className="px-5 pb-3 pt-1.5 text-right font-bold tabular-nums text-chili-600">{formatTk(due)}</td></tr>}
            </tfoot>
          </table>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-5 text-sm">
          <h2 className="mb-2 font-extrabold">Delivery to</h2>
          <p className="font-semibold text-ink">{order.restaurantName}</p>
          <p>{order.contactName} · <a href={`tel:${order.phone}`} className="text-chili-600 hover:underline">{order.phone}</a></p>
          <p className="mt-1">{order.address}, {order.area}</p>
          {order.note && <p className="mt-2 rounded-lg bg-surface-2 p-2 text-xs"><b>Note:</b> {order.note}</p>}
          {showAdmin && order.adminNote && <p className="mt-2 rounded-lg bg-primary-100 p-2 text-xs text-cocoa-700 dark:bg-primary-500/15 dark:text-primary-300"><b>Admin note:</b> {order.adminNote}</p>}
        </div>
        <div className="card p-5 text-sm">
          <h2 className="mb-2 font-extrabold">Payments</h2>
          {order.payments.length ? (
            <ul className="space-y-1.5">{order.payments.map((p, k) => (<li key={k} className="flex justify-between gap-2"><span>{fmtDate(p.createdAt)} · {p.method}</span><b className="tabular-nums text-leaf-600">{formatTk(p.amount)}</b></li>))}</ul>
          ) : <p className="text-muted">No payment recorded yet.</p>}
        </div>
      </div>
    </div>
  );
}
