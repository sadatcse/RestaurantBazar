import type { Metadata } from 'next';
import { requireDelivery } from '@/lib/server/auth';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { GridIcon, ReceiptIcon, UserIcon } from '@/components/ui/icons';

export const metadata: Metadata = { title: { default: 'Delivery', template: '%s | Delivery' }, robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function DeliveryLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDelivery('/delivery');
  return (
    <DashboardShell user={user} badge="Delivery" groups={[
      { title: 'My deliveries', items: [
        { href: '/delivery', label: 'Today & active', icon: <GridIcon width={18} height={18} />, exact: true },
        { href: '/delivery/history', label: 'Delivered', icon: <ReceiptIcon width={18} height={18} /> },
      ] },
      { title: 'Account', items: [{ href: '/delivery/password', label: 'Password', icon: <UserIcon width={18} height={18} /> }] },
    ]}>{children}</DashboardShell>
  );
}
