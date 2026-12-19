import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/server/auth';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { BoxIcon, GridIcon, ReceiptIcon, StoreIcon, TagIcon, TruckIcon, UserIcon, UsersIcon, WalletIcon } from '@/components/ui/icons';

export const metadata: Metadata = { title: { default: 'Admin', template: '%s | Admin' }, robots: { index: false } };
export const dynamic = 'force-dynamic';

const i = (C: typeof GridIcon) => <C width={18} height={18} />;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin('/admin');
  return (
    <DashboardShell user={user} badge="Admin" groups={[
      { title: 'Overview', items: [{ href: '/admin', label: 'Dashboard', icon: i(GridIcon), exact: true }] },
      { title: 'Sales', items: [
        { href: '/admin/orders', label: 'Orders', icon: i(ReceiptIcon) },
        { href: '/admin/customers', label: 'Customers & dues', icon: i(UsersIcon) },
      ] },
      { title: 'Catalog', items: [
        { href: '/admin/products', label: 'Products', icon: i(BoxIcon) },
        { href: '/admin/categories', label: 'Categories', icon: i(StoreIcon) },
        { href: '/admin/brands', label: 'Brands', icon: i(TagIcon) },
        { href: '/admin/inventory', label: 'Inventory', icon: i(BoxIcon) },
      ] },
      { title: 'Purchasing', items: [{ href: '/admin/vendors', label: 'Vendors & bills', icon: i(WalletIcon) }] },
      { title: 'Team & settings', items: [
        { href: '/admin/staff', label: 'Delivery staff', icon: i(TruckIcon) },
        { href: '/admin/settings', label: 'Store settings', icon: i(GridIcon), exact: true },
        { href: '/admin/settings/areas', label: 'Delivery areas', icon: i(TruckIcon) },
        { href: '/admin/settings/payments', label: 'Payments & gateways', icon: i(WalletIcon) },
        { href: '/admin/password', label: 'My password', icon: i(UserIcon) },
      ] },
    ]}>
      {children}
    </DashboardShell>
  );
}
