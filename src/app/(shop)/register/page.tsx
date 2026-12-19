import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/AuthShell';
import { safeNext } from '@/lib/server/auth';
import { RegisterForm } from './RegisterForm';
import { listDeliveryAreas } from '@/lib/server/settings';

export const metadata: Metadata = { title: 'Create account', robots: { index: false } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const areas = (await listDeliveryAreas()).map((a) => a.name);
  return <AuthShell><RegisterForm next={safeNext(next, '') || undefined} areas={areas} /></AuthShell>;
}
