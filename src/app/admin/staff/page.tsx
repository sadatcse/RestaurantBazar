import Link from 'next/link';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import { formatTk } from '@/lib/money';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { DataView, fmtDate } from '@/components/dashboard/DataView';
import { StaffForm } from '@/components/admin/StaffForm';
import { ButtonLink } from '@/components/ui/Button';

export const metadata = { title: 'Staff' };

export default async function Staff({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string }> }) {
  const sp = await searchParams;
  const pool = getPool()!;
  const [rows] = await pool.query<RowDataPacket[]>(`SELECT u.*,
    (SELECT COUNT(*) FROM orders o WHERE o.assigned_to = u.id AND o.status IN ('confirmed','processing','out_for_delivery')) active,
    (SELECT COUNT(*) FROM orders o WHERE o.assigned_to = u.id AND o.status = 'delivered' AND o.delivered_at >= CURDATE()) today,
    (SELECT COALESCE(SUM(l.credit),0) FROM customer_ledger l WHERE l.created_by = u.id AND l.entry_type = 'payment' AND l.created_at >= CURDATE()) collected
    FROM users u WHERE u.role IN ('delivery','admin') ORDER BY u.role DESC, u.name`);
  const editing = rows.find((r) => r.id === Number(sp.edit));
  return (
    <>
      <PageTitle title="Staff" subtitle="Delivery people log in on the same login page and see only their assigned orders." actions={editing && <ButtonLink href="/admin/staff" variant="secondary">+ New staff</ButtonLink>} />
      {sp.saved && <p role="status" className="mb-4 rounded-xl bg-leaf-50 p-3 text-sm text-leaf-600 dark:bg-leaf-500/15">Saved.</p>}
      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <DataView rows={rows} rowKey={(r) => r.id} rowHref={(r) => `/admin/staff?edit=${r.id}`} caption="Staff"
          columns={[
            { header: 'Name', cell: (r) => r.name, primary: true },
            { header: 'Role', cell: (r) => <span className="capitalize">{r.role}</span> },
            { header: 'Login', cell: (r) => <>{r.phone}<span className="block text-xs text-muted">{r.email}</span></> },
            { header: 'Active orders', cell: (r) => (r.role === 'delivery' ? <Link className="relative z-10 underline" href={`/admin/orders?assigned=${r.id}&status=active`}>{r.active}</Link> : '—') },
            { header: 'Delivered today', cell: (r) => (r.role === 'delivery' ? r.today : '—') },
            { header: 'Collected today', cell: (r) => (r.role === 'delivery' ? formatTk(Number(r.collected)) : '—'), align: 'right' },
            { header: 'Last login', cell: (r) => (r.last_login_at ? fmtDate(new Date(r.last_login_at).toISOString()) : 'never') },
            { header: 'Status', cell: (r) => (r.is_active ? 'Active' : <span className="text-chili-600">Disabled</span>) },
          ]} />
        <div><StaffForm key={editing?.id ?? 'new'} s={editing && { id: editing.id, name: editing.name, phone: editing.phone, email: editing.email, isActive: !!editing.is_active, role: editing.role }} /></div>
      </div>
    </>
  );
}
