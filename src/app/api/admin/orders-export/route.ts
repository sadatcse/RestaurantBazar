import type { NextRequest } from 'next/server';
import { getCurrentUser } from '@/lib/server/auth';
import { exportOrders } from '@/lib/server/orders';
import { parseOrderFilters } from '@/features/admin/orderFilters';

export const dynamic = 'force-dynamic';

const cell = (v: unknown) => {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = `'${s}`; // block spreadsheet formula injection
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') return new Response('Forbidden', { status: 403 });
  const rows = await exportOrders(parseOrderFilters(Object.fromEntries(req.nextUrl.searchParams)));
  const head = ['Order', 'Date', 'Restaurant', 'Contact', 'Phone', 'Area', 'Status', 'Payment method', 'Payment status', 'Items', 'Total (BDT)', 'Paid (BDT)', 'Delivery person'];
  const lines = rows.map((o) => [o.orderNo, o.createdAt, o.restaurantName, o.contactName, o.phone, o.area, o.status, o.paymentMethod, o.paymentStatus, o.itemCount, o.total / 100, o.amountPaid / 100, o.assignedName ?? ''].map(cell).join(','));
  return new Response(`\uFEFF${[head.join(','), ...lines].join('\n')}`, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="orders-${new Date().toISOString().slice(0, 10)}.csv"`, 'Cache-Control': 'private, no-store' },
  });
}
