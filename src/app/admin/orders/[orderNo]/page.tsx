import { notFound } from 'next/navigation';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import { getOrder } from '@/lib/server/orders';
import { customerBalance } from '@/lib/server/ledger';
import { NEXT_STATUSES, STATUS_LABEL } from '@/features/orders/status';
import { assignDeliveryAction, deliverOrderAction, recordPaymentAction, saveAdminNoteAction, setOrderStatusAction } from '@/features/admin/orders';
import { formatTk } from '@/lib/money';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { OrderDetailView } from '@/components/orders/OrderDetailView';
import { OrderTimeline } from '@/components/orders/OrderTimeline';
import { ActionForm } from '@/components/admin/ActionForm';
import { ButtonLink } from '@/components/ui/Button';
import { inputClass } from '@/components/ui/Field';
import Link from 'next/link';

export default async function AdminOrder({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const order = await getOrder(orderNo);
  if (!order) notFound();
  const pool = getPool()!;
  const [[staff], due] = await Promise.all([
    pool.query<RowDataPacket[]>("SELECT id, name, phone FROM users WHERE role = 'delivery' AND is_active = 1 ORDER BY name"),
    customerBalance(pool, order.phone),
  ]);
  const next = NEXT_STATUSES[order.status].filter((s) => s !== 'delivered');
  const canDeliver = ['confirmed', 'processing', 'out_for_delivery'].includes(order.status);
  const outstanding = Math.max(0, order.total - order.amountPaid);
  return (
    <>
      <PageTitle title={`Order ${order.orderNo}`} subtitle={`${order.restaurantName} · customer balance ${due > 0 ? `due ${formatTk(due)}` : 'clear'}`}
        actions={<><ButtonLink href={`/invoice/${order.orderNo}`} variant="ghost" target="_blank">Print invoice</ButtonLink>{order.userId && <ButtonLink href={`/admin/customers/${order.userId}`} variant="secondary">Customer</ButtonLink>}</>} />
      <div className="grid gap-6 2xl:grid-cols-[1fr_400px]">
        <OrderDetailView order={order} showAdmin />
        <aside className="space-y-4">
          {next.length > 0 && (
            <section className="card p-5" aria-labelledby="st-h">
              <h2 id="st-h" className="mb-3 font-extrabold">Update status</h2>
              <ActionForm action={setOrderStatusAction} submit="Update status">
                <input type="hidden" name="orderNo" value={order.orderNo} />
                <label className="block text-sm font-semibold">New status
                  <select name="status" className={`${inputClass} mt-1`} defaultValue={next[0]}>{next.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select>
                </label>
                <label className="block text-sm font-semibold">Note (shown to customer)<input name="note" className={`${inputClass} mt-1`} maxLength={500} /></label>
                <p className="text-xs text-muted">Cancelling returns the items to stock.</p>
              </ActionForm>
            </section>
          )}
          {canDeliver && (
            <section className="card p-5" aria-labelledby="dl-h">
              <h2 id="dl-h" className="mb-3 font-extrabold">Mark delivered</h2>
              <ActionForm action={deliverOrderAction} submit="Mark delivered" variant="primary">
                <input type="hidden" name="orderNo" value={order.orderNo} />
                <label className="block text-sm font-semibold">Collected now (৳)<input name="collected" type="number" min={0} step="1" defaultValue={outstanding / 100} className={`${inputClass} mt-1`} /></label>
                <label className="block text-sm font-semibold">Method<select name="method" className={`${inputClass} mt-1`}><option value="cash">Cash</option><option value="bkash">bKash</option><option value="nagad">Nagad</option><option value="bank">Bank</option></select></label>
                <p className="text-xs text-muted">Collect less than {formatTk(outstanding)} to leave the rest as due on the customer’s ledger.</p>
              </ActionForm>
            </section>
          )}
          <section className="card p-5" aria-labelledby="as-h">
            <h2 id="as-h" className="mb-3 font-extrabold">Delivery person</h2>
            <ActionForm action={assignDeliveryAction} submit="Save" variant="secondary">
              <input type="hidden" name="orderNo" value={order.orderNo} />
              <select name="staffId" defaultValue={order.assignedTo ?? ''} className={inputClass} aria-label="Delivery person">
                <option value="">Not assigned</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.phone}</option>)}
              </select>
              {!staff.length && <p className="text-xs text-muted"><Link href="/admin/staff" className="underline">Add delivery staff</Link> first.</p>}
            </ActionForm>
          </section>
          {outstanding > 0 && order.status === 'delivered' && (
            <section className="card p-5" aria-labelledby="py-h">
              <h2 id="py-h" className="mb-3 font-extrabold">Record payment (due {formatTk(outstanding)})</h2>
              <ActionForm action={recordPaymentAction} submit="Record payment" variant="secondary">
                <input type="hidden" name="orderNo" value={order.orderNo} />
                <div className="grid grid-cols-2 gap-2">
                  <input name="amount" type="number" min={1} placeholder="Amount ৳" className={inputClass} aria-label="Amount" />
                  <select name="method" className={inputClass} aria-label="Method"><option value="cash">Cash</option><option value="bkash">bKash</option><option value="nagad">Nagad</option><option value="bank">Bank</option></select>
                </div>
                <input name="note" placeholder="Note (optional)" className={inputClass} aria-label="Note" />
              </ActionForm>
            </section>
          )}
          <section className="card p-5" aria-labelledby="nt-h">
            <h2 id="nt-h" className="mb-3 font-extrabold">Internal note</h2>
            <ActionForm action={saveAdminNoteAction} submit="Save note" variant="ghost">
              <input type="hidden" name="orderNo" value={order.orderNo} />
              <textarea name="adminNote" defaultValue={order.adminNote} rows={3} className={`${inputClass} h-auto py-2`} aria-label="Internal note" maxLength={500} />
            </ActionForm>
          </section>
          <section className="card p-5"><h2 className="mb-4 font-extrabold">Timeline</h2><OrderTimeline status={order.status} log={order.log} />
            <ul className="mt-4 space-y-1 border-t border-line/10 pt-3 text-xs text-muted">{order.log.map((l, k) => <li key={k}>{new Date(l.createdAt).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })} · {STATUS_LABEL[l.status]}{l.byName ? ` · ${l.byName}` : ''}{l.note ? ` — ${l.note}` : ''}</li>)}</ul>
          </section>
        </aside>
      </div>
    </>
  );
}
