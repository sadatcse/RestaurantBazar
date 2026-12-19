import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import { formatTk } from '@/lib/money';
import { PageTitle, StatTile } from '@/components/dashboard/DashboardShell';
import { DataView, Pager, fmtDate, qs } from '@/components/dashboard/DataView';

export const metadata = { title: 'Customers' };

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string; due?: string; page?: string }> }) {
  const sp = await searchParams;
  const pool = getPool()!;
  const page = Math.max(1, Number(sp.page) || 1);
  const where = ["u.role = 'customer'"];
  const params: unknown[] = [];
  if (sp.q) { const like = `%${sp.q.slice(0, 80).replace(/[\\%_]/g, (m) => `\\${m}`)}%`; where.push('(u.name LIKE ? OR u.restaurant_name LIKE ? OR u.phone LIKE ? OR u.email LIKE ?)'); params.push(like, like, like, like); }
  const due = '(SELECT COALESCE(SUM(debit) - SUM(credit),0) FROM customer_ledger l WHERE l.phone = u.phone)';
  if (sp.due) where.push(`${due} > 0`);
  const w = where.join(' AND ');
  const [[[c]], [rows], [[t]]] = await Promise.all([
    pool.query<RowDataPacket[]>(`SELECT COUNT(*) n FROM users u WHERE ${w}`, params),
    pool.query<RowDataPacket[]>(`SELECT u.*, ${due} due, (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) orders, (SELECT COALESCE(SUM(total),0) FROM orders o WHERE o.user_id = u.id AND o.status <> 'cancelled') spent
      FROM users u WHERE ${w} ORDER BY due DESC, u.created_at DESC LIMIT 25 OFFSET ?`, [...params, (page - 1) * 25]),
    pool.query<RowDataPacket[]>('SELECT COALESCE(SUM(debit) - SUM(credit),0) due FROM customer_ledger'),
  ]);
  return (
    <>
      <PageTitle title="Customers & dues" subtitle="Restaurant accounts, their orders and ledger balance" />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3"><StatTile label="Customers" value={String(c.n)} /><StatTile label="Total due" value={formatTk(Math.max(0, Number(t.due)))} tone="red" hint="All customers, incl. guests" /></div>
      <form method="get" className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder="Name, restaurant, phone or email" className="h-10 min-w-56 flex-1 rounded-xl border border-line/15 bg-surface px-3 text-sm" aria-label="Search customers" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="due" value="1" defaultChecked={!!sp.due} className="accent-chili-500" /> With due only</label>
        <button className="h-10 rounded-xl bg-chili-500 px-4 text-sm font-bold text-white">Filter</button>
      </form>
      <DataView rows={rows} rowKey={(r) => r.id} rowHref={(r) => `/admin/customers/${r.id}`} caption="Customers"
        columns={[
          { header: 'Restaurant', cell: (r) => <>{r.restaurant_name || r.name}<span className="block text-xs font-normal text-muted">{r.name}</span></>, primary: true },
          { header: 'Phone', cell: (r) => r.phone },
          { header: 'Area', cell: (r) => r.area || '—' },
          { header: 'Orders', cell: (r) => r.orders },
          { header: 'Purchases', cell: (r) => formatTk(Number(r.spent)), align: 'right' },
          { header: 'Due', cell: (r) => <b className={Number(r.due) > 0 ? 'text-chili-600' : 'text-muted'}>{formatTk(Math.max(0, Number(r.due)))}</b>, align: 'right' },
          { header: 'Joined', cell: (r) => fmtDate(new Date(r.created_at).toISOString(), false) },
          { header: 'Status', cell: (r) => (r.is_active ? 'Active' : <span className="text-chili-600">Blocked</span>) },
        ]} />
      <Pager page={page} totalPages={Math.ceil(Number(c.n) / 25)} href={(p) => `/admin/customers${qs({ ...sp, page: p })}`} />
    </>
  );
}
