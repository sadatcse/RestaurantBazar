import { getSettingsForAdmin } from '@/lib/server/settings';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { GeneralSettingsForm } from '@/components/admin/SettingsForms';

export const metadata = { title: 'Settings' };
export default async function SettingsPage() {
  const s = await getSettingsForAdmin();
  return (<><PageTitle title="Store settings" subtitle="Contact details, delivery rules, live chat and SEO" /><GeneralSettingsForm s={s} /></>);
}
