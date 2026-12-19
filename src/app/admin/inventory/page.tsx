import Link from 'next/link';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import { adjustStockAction } from '@/features/admin/catalog';
import { formatTk } from '@/lib/money';
import { PageTitle, StatTile } from '@/components/dashboard/DashboardShell';
import { Pager, fmtDate, qs } from '@/components/dashboard/DataView';
import { ActionForm } from '@/components/admin/ActionForm';

export const metadata = { title: 'Inventory' };

export default async function Inventory({ searchParams }: { searchParams: Promise<{ q?: string; low?: string; page?: string }> }) {
  const sp = await searchParams;
  const pool = getPool()!;
  const page = Math.max(1, Number(sp.page) || 1);
  const where = ['p.track_stock = 1'];
  const params: unknown[] = [];
  if (sp.q) { const like = `%${sp.q.slice(0, 80).replace(/[\\%_]/g, (m) => `\\${m}`)}%`; where.push('(p.name LIKE ? OR v.sku LIKE ?)'); params.push(like, like); }
  if (sp.low) where.push('v.stock <= p.low_stock_at');
  const w = where.join(' AND ');
  const [[[c]], [rows], [[val]], [moves]] = await Promise.all([
    pool.query<RowDataPacket[]>(`SELECT COUNT(*) n FROM product_variants v JOIN products p ON p.id = v.product_id WHERE ${w}`, params),
    pool.query<RowDataPacket[]>(`SELECT v.id, v.sku, v.label, v.stock, v.cost_price, v.price, p.name, p.low_stock_at FROM product_variants v JOIN products p ON p.id = v.product_id WHERE ${w} ORDER BY (v.stock <= p.low_stock_at) DESC, p.name LIMIT 30 OFFSET ?`, [...params, (page - 1) * 30]),
    pool.query<RowDataPacket[]>('SELECT COALESCE(SUM(v.stock * COALESCE(v.cost_price, v.price)),0) value, COALESCE(SUM(v.stock),0) units, SUM(v.stock <= p.low_stock_at) low FROM product_variants v JOIN products p ON p.id = v.product_id WHERE p.track_stock = 1 AND v.stock > 0 OR (p.track_stock = 1 AND v.stock <= 0)'),
    pool.query<RowDataPacket[]>('SELECT m.*, v.sku, p.name, u.name AS by_name FROM inventory_movements m JOIN product_variants v ON v.id = m.variant_id JOIN products p ON p.id = v.product_id LEFT JOIN users u ON u.id = m.created_by ORDER BY m.id DESC LIMIT 15'),
  ]);
  const inp = 'h-9 rounded-lg border border-line/15 bg-surface px-2 text-sm text-ink';
  return (
    <>
      <PageTitle title="Inventory" subtitle="Stock goes down with orders, back up with cancellations, and up with vendor bills." />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatTile label="Stock value (cost)" value={formatTk(Number(val.value))} />
        <StatTile label="Units in stock" value={String(val.units)} tone="green" />
        <StatTile label="Low / out of stock" value={String(val.low ?? 0)} tone="red" hint="Needs reorder" />
      </div>
      <form method="get" className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder="Search product or SKU" className={`${inp} h-10 min-w-56 flex-1 px-3`} aria-label="Search" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="low" value="1" defaultChecked={!!sp.low} className="accent-chili-500" /> Low stock only</label>
        <button className="h-10 rounded-xl bg-chili-500 px-4 text-sm font-bold text-white">Filter</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-line/10 text-left text-xs uppercase text-muted"><th className="px-4 py-3">Product</th><th className="px-4 py-3 text-right">Stock</th><th className="px-4 py-3">Adjust</th></tr></thead>
          <tbody className="divide-y divide-line/10">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2.5"><b className="text-ink">{r.name}</b><span className="block text-xs text-muted">{r.label} · {r.sku} · cost {r.cost_price ? formatTk(r.cost_price) : '—'}</span></td>
                <td className={`px-4 py-2.5 text-right text-base font-bold tabular-nums ${r.stock <= 0 ? 'text-chili-600' : r.stock <= r.low_stock_at ? 'text-tangerine-600' : 'text-ink'}`}>{r.stock}</td>
                <td className="px-4 py-2.5">
                  <ActionForm action={adjustStockAction} submit="Apply" variant="secondary" className="flex flex-wrap items-center gap-2 space-y-0 [&>button]:h-9">
                    <input type="hidden" name="variantId" value={r.id} />
                    <select name="mode" className={inp} aria-label="Adjustment type"><option value="add">Add</option><option value="remove">Remove</option><option value="set">Set to</option></select>
                    <input name="qty" type="number" min={0} className={`${inp} w-20`} aria-label="Quantity" />
                    <input name="note" placeholder="Reason" className={`${inp} w-36`} aria-label="Reason" />
                  </ActionForm>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} totalPages={Math.ceil(Number(c.n) / 30)} href={(p) => `/admin/inventory${qs({ ...sp, page: p })}`} />
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-extrabold">Recent stock movements</h2>
        <ul className="card divide-y divide-line/10 text-sm">
          {moves.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2">
              <span>{m.name} <span className="text-muted">· {m.sku}</span><span className="block text-xs text-muted">{fmtDate(new Date(m.created_at).toISOString())} · {m.reason.replace('_', ' ')}{m.note ? ` · ${m.note}` : ''}{m.by_name ? ` · ${m.by_name}` : ''}</span></span>
              <b className={m.change_qty < 0 ? 'text-chili-600' : 'text-leaf-600'}>{m.change_qty > 0 ? '+' : ''}{m.change_qty} → {m.balance_after}</b>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">Buying stock? <Link href="/admin/vendors" className="underline">Add a vendor bill</Link> — it increases stock and updates the vendor ledger.</p>
      </section>
    </>
  );
}
