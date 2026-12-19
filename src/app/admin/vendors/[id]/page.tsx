import { notFound } from 'next/navigation';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import { vendorPaymentAction } from '@/features/admin/people';
import { formatTk } from '@/lib/money';
import { PageTitle, StatTile } from '@/components/dashboard/DashboardShell';
import { LedgerTable } from '@/components/dashboard/LedgerTable';
import { VendorForm } from '@/components/admin/VendorForms';
import { ActionForm } from '@/components/admin/ActionForm';
import { ButtonLink } from '@/components/ui/Button';
import { inputClass } from '@/components/ui/Field';

export const metadata = { title: 'Vendor' };

export default async function VendorPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; purchase?: string }> }) {
  const id = Number((await params).id);
  const sp = await searchParams;
  const pool = getPool()!;
  const [[v]] = await pool.query<RowDataPacket[]>('SELECT * FROM vendors WHERE id = ?', [id]);
  if (!v) notFound();
  const [[vp], [products], [ledger], [bills]] = await Promise.all([
    pool.query<RowDataPacket[]>('SELECT product_id FROM vendor_products WHERE vendor_id = ?', [id]),
    pool.query<RowDataPacket[]>('SELECT id, name FROM products ORDER BY name'),
    pool.query<RowDataPacket[]>('SELECT l.*, p.bill_no FROM vendor_ledger l LEFT JOIN purchases p ON p.id = l.purchase_id WHERE l.vendor_id = ? ORDER BY l.created_at, l.id', [id]),
    pool.query<RowDataPacket[]>('SELECT p.*, (SELECT COUNT(*) FROM purchase_items i WHERE i.purchase_id = p.id) line_count FROM purchases p WHERE p.vendor_id = ? ORDER BY p.bill_date DESC, p.id DESC LIMIT 20', [id]),
  ]);
  const billed = ledger.reduce((s, r) => s + r.credit, 0);
  const paid = ledger.reduce((s, r) => s + r.debit, 0);
  return (
    <>
      <PageTitle title={v.name} subtitle={v.company} actions={<ButtonLink href={`/admin/vendors/${id}/purchase`} variant="brand">+ New purchase bill</ButtonLink>} />
      {sp.saved && <p role="status" className="mb-4 rounded-xl bg-leaf-50 p-3 text-sm text-leaf-600 dark:bg-leaf-500/15">Vendor saved.</p>}
      {sp.purchase && <p role="status" className="mb-4 rounded-xl bg-leaf-50 p-3 text-sm text-leaf-600 dark:bg-leaf-500/15">Bill saved and stock added.</p>}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatTile label="Total billed" value={formatTk(billed)} />
        <StatTile label="Total paid" value={formatTk(paid)} tone="green" />
        <StatTile label="Payable now" value={formatTk(Math.max(0, billed - paid))} tone="red" />
      </div>
      <div className="grid gap-6 2xl:grid-cols-[1fr_440px]">
        <div className="space-y-6">
          <section>
            <h2 className="mb-3 text-lg font-extrabold">Ledger</h2>
            <LedgerTable mode="vendor" rows={ledger.map((r) => ({ id: r.id, date: new Date(r.created_at).toISOString(), type: r.entry_type, ref: r.bill_no ?? '', note: r.note, method: r.method, debit: r.debit, credit: r.credit }))} />
          </section>
          <section>
            <h2 className="mb-3 text-lg font-extrabold">Purchase bills</h2>
            <ul className="card divide-y divide-line/10 text-sm">
              {bills.length ? bills.map((b) => (
                <li key={b.id} className="flex justify-between gap-2 px-4 py-2.5"><span><b className="text-ink">{b.bill_no || `#${b.id}`}</b> · {new Date(b.bill_date).toLocaleDateString('en-GB')} · {b.line_count} items</span><span className="tabular-nums">{formatTk(b.total)} <span className="text-xs text-muted">(paid {formatTk(b.paid_amount)})</span></span></li>
              )) : <li className="p-4 text-muted">No bills yet.</li>}
            </ul>
          </section>
        </div>
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-3 font-extrabold">Pay vendor</h2>
            <ActionForm action={vendorPaymentAction} submit="Record payment" variant="secondary">
              <input type="hidden" name="vendorId" value={id} />
              <div className="grid grid-cols-2 gap-2">
                <input name="amount" type="number" min={1} step="0.01" placeholder="Amount ৳" className={inputClass} aria-label="Amount" />
                <select name="method" className={inputClass} aria-label="Method"><option value="cash">Cash</option><option value="bank">Bank</option><option value="bkash">bKash</option><option value="cheque">Cheque</option></select>
              </div>
              <input name="note" placeholder="Note" className={inputClass} aria-label="Note" />
            </ActionForm>
          </section>
          <VendorForm v={{ id, name: v.name, company: v.company, phone: v.phone, email: v.email, address: v.address, note: v.note, isActive: !!v.is_active, products: vp.map((r) => r.product_id) }} products={products.map((p) => ({ id: p.id, name: p.name }))} />
        </div>
      </div>
    </>
  );
}
