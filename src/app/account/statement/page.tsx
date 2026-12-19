import type { RowDataPacket } from 'mysql2/promise';
import { requireUser } from '@/lib/server/auth';
import { getPool } from '@/lib/server/db';
import { formatTk } from '@/lib/money';
import { PageTitle, StatTile } from '@/components/dashboard/DashboardShell';
import { LedgerTable } from '@/components/dashboard/LedgerTable';

export const metadata = { title: 'Statement' };

export default async function Statement() {
  const user = await requireUser('/account/statement');
  const pool = getPool()!;
  const [rows] = await pool.query<RowDataPacket[]>('SELECT l.*, o.order_no FROM customer_ledger l LEFT JOIN orders o ON o.id = l.order_id WHERE l.phone = ? ORDER BY l.created_at, l.id', [user.phone]);
  const [[u]] = await pool.query<RowDataPacket[]>('SELECT credit_limit FROM users WHERE id = ?', [user.id]);
  const debit = rows.reduce((s, r) => s + r.debit, 0);
  const credit = rows.reduce((s, r) => s + r.credit, 0);
  const due = debit - credit;
  return (
    <>
      <PageTitle title="Statement & dues" subtitle="Every delivered order and every payment on your account." />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Total billed" value={formatTk(debit)} />
        <StatTile label="Total paid" value={formatTk(credit)} tone="green" />
        <StatTile label={due >= 0 ? 'Due now' : 'Advance'} value={formatTk(Math.abs(due))} tone={due > 0 ? 'red' : 'green'} />
        <StatTile label="Credit limit" value={Number(u.credit_limit) ? formatTk(Number(u.credit_limit)) : '—'} hint={Number(u.credit_limit) ? 'Pay later enabled' : 'Call us to apply'} tone="brown" />
      </div>
      <LedgerTable mode="customer" rows={rows.map((r) => ({ id: r.id, date: new Date(r.created_at).toISOString(), type: r.entry_type, ref: r.order_no ?? '', note: r.note, method: r.method, debit: r.debit, credit: r.credit }))} />
    </>
  );
}
