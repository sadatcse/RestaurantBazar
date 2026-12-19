import { getSettingsForAdmin } from '@/lib/server/settings';
import { hasAppSecret } from '@/lib/server/crypto';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { PaymentSettingsForm } from '@/components/admin/SettingsForms';

export const metadata = { title: 'Payments' };
export default async function PaymentsPage() {
  const s = await getSettingsForAdmin();
  return (<><PageTitle title="Payments & gateways" subtitle="bKash, Nagad, SSLCommerz and offline methods shown at checkout" /><PaymentSettingsForm p={s.payments} saved={s.secretSaved} hasSecret={hasAppSecret()} /></>);
}
