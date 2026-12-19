import Link from 'next/link';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import { formatTk } from '@/lib/money';
import { PageTitle, StatTile } from '@/components/dashboard/DashboardShell';
import { DataView } from '@/components/dashboard/DataView';
import { VendorForm } from '@/components/admin/VendorForms';

export const metadata = { title: 'Vendors' };

export default async function Vendors() {
  const pool = getPool()!;
  const [[rows], [products]] = await Promise.all([
    pool.query<RowDataPacket[]>(`SELECT v.*, (SELECT COALESCE(SUM(credit) - SUM(debit),0) FROM vendor_ledger l WHERE l.vendor_id = v.id) payable,
      (SELECT COUNT(*) FROM vendor_products vp WHERE vp.vendor_id = v.id) items, (SELECT MAX(bill_date) FROM purchases p WHERE p.vendor_id = v.id) last_bill FROM vendors v ORDER BY v.is_active DESC, v.name`),
    pool.query<RowDataPacket[]>('SELECT id, name FROM products ORDER BY name'),
  ]);
  const payable = rows.reduce((s, r) => s + Math.max(0, Number(r.payable)), 0);
  return (
    <>
      <PageTitle title="Vendors & purchase bills" subtitle="Suppliers, what they supply, bills and payments" />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3"><StatTile label="Vendors" value={String(rows.length)} /><StatTile label="Total payable" value={formatTk(payable)} tone="red" /></div>
      <div className="grid gap-6 xl:grid-cols-[1fr_440px]">
        <DataView rows={rows} rowKey={(r) => r.id} rowHref={(r) => `/admin/vendors/${r.id}`} caption="Vendors" empty="No vendors yet. Add your first supplier."
          columns={[
            { header: 'Vendor', cell: (r) => <>{r.name}{r.company && <span className="block text-xs font-normal text-muted">{r.company}</span>}</>, primary: true },
            { header: 'Phone', cell: (r) => r.phone || '—' },
            { header: 'Products', cell: (r) => r.items },
            { header: 'Last bill', cell: (r) => (r.last_bill ? new Date(r.last_bill).toLocaleDateString('en-GB') : '—') },
            { header: 'Payable', cell: (r) => <b className={Number(r.payable) > 0 ? 'text-chili-600' : ''}>{formatTk(Math.max(0, Number(r.payable)))}</b>, align: 'right' },
            { header: '', cell: (r) => <Link href={`/admin/vendors/${r.id}/purchase`} className="relative z-10 text-xs font-semibold text-chili-600 hover:underline">+ Bill</Link>, hideOnCard: true },
          ]} />
        <div><VendorForm products={products.map((p) => ({ id: p.id, name: p.name }))} /></div>
      </div>
    </>
  );
}
