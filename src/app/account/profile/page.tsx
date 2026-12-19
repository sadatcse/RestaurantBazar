import { requireUser } from '@/lib/server/auth';
import { listDeliveryAreas } from '@/lib/server/settings';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { ProfileForm } from './ProfileForm';

export const metadata = { title: 'Profile' };
export default async function ProfilePage() {
  const user = await requireUser('/account/profile');
  const areas = (await listDeliveryAreas()).map((a) => a.name);
  return (<><PageTitle title="Profile & delivery address" subtitle={`Mobile: ${user.phone} (call us to change it)`} /><ProfileForm user={user} areas={areas} /></>);
}
