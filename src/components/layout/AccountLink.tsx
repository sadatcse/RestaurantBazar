'use client';
import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { UserIcon } from '@/components/ui/icons';

const readHint = () => {
  const raw = document.cookie.split('; ').find((c) => c.startsWith('rb_user='))?.slice(8);
  return raw ?? '';
};
const subscribe = () => () => {};

/** Header account link. The cookie is only a display hint; pages check the real session on the server. */
export function AccountLink({ className = '' }: { className?: string }) {
  const raw = useSyncExternalStore(subscribe, readHint, () => '');
  let hint: { n?: string; r?: string } = {};
  try { hint = raw ? JSON.parse(decodeURIComponent(decodeURIComponent(raw))) : {}; } catch {}
  const href = hint.r === 'admin' ? '/admin' : hint.n ? '/account' : '/login';
  const label = hint.n ? (hint.r === 'admin' ? 'Admin' : `Hi, ${hint.n}`) : 'Login';
  return (
    <Link href={href} className={`h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-ink hover:bg-surface-2 ${className}`}>
      <UserIcon /> <span className="max-w-28 truncate">{label}</span>
    </Link>
  );
}
