import { notFound } from 'next/navigation';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { PurchaseForm } from '@/components/admin/VendorForms';

export const metadata = { title: 'New purchase bill' };

export default async function NewPurchase({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const pool = getPool()!;
  const [[v]] = await pool.query<RowDataPacket[]>('SELECT id, name FROM vendors WHERE id = ?', [id]);
  if (!v) notFound();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT pv.id, pv.label, pv.sku, COALESCE(pv.cost_price, pv.price) cost, p.name, EXISTS(SELECT 1 FROM vendor_products x WHERE x.vendor_id = ? AND x.product_id = p.id) supplied
     FROM product_variants pv JOIN products p ON p.id = pv.product_id ORDER BY p.name`, [id]);
  return (
    <>
      <PageTitle title={`New purchase bill — ${v.name}`} subtitle="Record goods received from this vendor" />
      <PurchaseForm vendorId={id} options={rows.map((r) => ({ variantId: r.id, label: `${r.name} · ${r.label} (${r.sku})`, cost: Number(r.cost), supplied: !!r.supplied }))} />
    </>
  );
}
