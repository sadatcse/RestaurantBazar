import { PageTitle } from '@/components/dashboard/DashboardShell';
import { PasswordForm } from '@/components/auth/PasswordForm';

export const metadata = { title: 'Password' };
export default function Page() {
  return (<><PageTitle title="Change password" /><PasswordForm /></>);
}
