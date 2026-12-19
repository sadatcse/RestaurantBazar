import { notFound } from 'next/navigation';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import { listOrders } from '@/lib/server/orders';
import { customerLedgerAction, updateCustomerAction } from '@/features/admin/people';
import { formatTk } from '@/lib/money';
import { PageTitle, StatTile } from '@/components/dashboard/DashboardShell';
import { DataView, fmtDate } from '@/components/dashboard/DataView';
import { LedgerTable } from '@/components/dashboard/LedgerTable';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { ActionForm } from '@/components/admin/ActionForm';
import { inputClass } from '@/components/ui/Field';

export const metadata = { title: 'Customer' };

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const pool = getPool()!;
  const [[u]] = await pool.query<RowDataPacket[]>("SELECT * FROM users WHERE id = ? AND role = 'customer'", [id]);
  if (!u) notFound();
  const [[ledger], orders] = await Promise.all([
    pool.query<RowDataPacket[]>('SELECT l.*, o.order_no FROM customer_ledger l LEFT JOIN orders o ON o.id = l.order_id WHERE l.phone = ? ORDER BY l.created_at, l.id', [u.phone]),
    listOrders({ userId: id, limit: 20 }),
  ]);
  const billed = ledger.reduce((s, r) => s + r.debit, 0);
  const paid = ledger.reduce((s, r) => s + r.credit, 0);
  return (
    <>
      <PageTitle title={u.restaurant_name || u.name} subtitle={`${u.name} · ${u.phone}${u.email ? ` · ${u.email}` : ''} · ${u.address}, ${u.area}`} />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Orders" value={String(orders.total)} />
        <StatTile label="Billed" value={formatTk(billed)} tone="brown" />
        <StatTile label="Paid" value={formatTk(paid)} tone="green" />
        <StatTile label="Due" value={formatTk(Math.max(0, billed - paid))} tone="red" hint={u.credit_limit ? `Credit limit ${formatTk(u.credit_limit)}` : 'No credit'} />
      </div>
      <div className="grid gap-6 2xl:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          <section><h2 className="mb-3 text-lg font-extrabold">Ledger</h2>
            <LedgerTable mode="customer" rows={ledger.map((r) => ({ id: r.id, date: new Date(r.created_at).toISOString(), type: r.entry_type, ref: r.order_no ?? '', note: r.note, method: r.method, debit: r.debit, credit: r.credit }))} />
          </section>
          <section><h2 className="mb-3 text-lg font-extrabold">Orders</h2>
            <DataView rows={orders.items} rowKey={(o) => o.orderNo} rowHref={(o) => `/admin/orders/${o.orderNo}`} caption="Customer orders"
              columns={[{ header: 'Order', cell: (o) => o.orderNo, primary: true }, { header: 'Date', cell: (o) => fmtDate(o.createdAt) }, { header: 'Status', cell: (o) => <StatusBadge status={o.status} /> }, { header: 'Payment', cell: (o) => o.paymentStatus }, { header: 'Total', cell: (o) => formatTk(o.total), align: 'right' }]} />
          </section>
        </div>
        <div className="space-y-6">
          <section className="card p-5"><h2 className="mb-3 font-extrabold">Receive payment / adjust</h2>
            <ActionForm action={customerLedgerAction} submit="Save entry" variant="secondary">
              <input type="hidden" name="phone" value={u.phone} />
              <select name="kind" className={inputClass} aria-label="Entry type"><option value="payment">Payment received (reduces due)</option><option value="adjustment">Discount / write-off (reduces due)</option><option value="charge">Extra charge (adds to due)</option></select>
              <div className="grid grid-cols-2 gap-2">
                <input name="amount" type="number" min={1} step="0.01" placeholder="Amount ৳" className={inputClass} aria-label="Amount" />
                <select name="method" className={inputClass} aria-label="Method"><option value="cash">Cash</option><option value="bkash">bKash</option><option value="nagad">Nagad</option><option value="bank">Bank</option></select>
              </div>
              <input name="note" placeholder="Note" className={inputClass} aria-label="Note" />
            </ActionForm>
          </section>
          <section className="card p-5"><h2 className="mb-3 font-extrabold">Account</h2>
            <ActionForm action={updateCustomerAction} submit="Save" variant="ghost">
              <input type="hidden" name="id" value={id} />
              <label className="block text-sm font-semibold">Credit limit for “Pay later” (৳, 0 = off)<input name="creditLimit" type="number" min={0} defaultValue={u.credit_limit / 100} className={`${inputClass} mt-1`} /></label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={!!u.is_active} className="accent-chili-500" /> Account active (untick to block login)</label>
            </ActionForm>
          </section>
        </div>
      </div>
    </>
  );
}
