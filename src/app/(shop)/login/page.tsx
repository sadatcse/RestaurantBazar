import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/AuthShell';
import { safeNext } from '@/lib/server/auth';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Log in', robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safe = safeNext(next, '');
  return <AuthShell><LoginForm next={safe || undefined} /></AuthShell>;
}
