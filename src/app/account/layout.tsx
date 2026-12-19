import type { Metadata } from 'next';
import { requireUser } from '@/lib/server/auth';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { GridIcon, ReceiptIcon, UserIcon, WalletIcon, StoreIcon } from '@/components/ui/icons';

export const metadata: Metadata = { title: { default: 'My account', template: '%s | My account' }, robots: { index: false } };

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser('/account');
  return (
    <DashboardShell user={user} badge="Account" groups={[
      { title: 'My business', items: [
        { href: '/account', label: 'Overview', icon: <GridIcon width={18} height={18} />, exact: true },
        { href: '/account/orders', label: 'My orders', icon: <ReceiptIcon width={18} height={18} /> },
        { href: '/account/statement', label: 'Statement & dues', icon: <WalletIcon width={18} height={18} /> },
      ] },
      { title: 'Settings', items: [
        { href: '/account/profile', label: 'Profile & address', icon: <UserIcon width={18} height={18} /> },
        { href: '/account/password', label: 'Password', icon: <UserIcon width={18} height={18} /> },
      ] },
      { title: 'Shop', items: [{ href: '/products', label: 'Browse products', icon: <StoreIcon width={18} height={18} /> }] },
    ]}>
      {children}
    </DashboardShell>
  );
}
