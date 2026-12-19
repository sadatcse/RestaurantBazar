import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { SessionUser } from '@/lib/server/auth';
import { logoutAction } from '@/features/auth/actions';
import { LogoutIcon, StoreIcon } from '@/components/ui/icons';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { MobileDashboardNav, SidebarNav, type NavGroup } from './DashboardNav';

function UserCard({ user }: { user: SessionUser }) {
  return (
    <div className="flex items-center gap-2">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-500 font-bold text-cocoa-700" aria-hidden>{user.name.charAt(0).toUpperCase()}</span>
      <span className="min-w-0 flex-1 text-xs">
        <b className="block truncate text-sm text-ink">{user.name}</b>
        <span className="block truncate text-muted">{user.role === 'admin' ? 'Administrator' : user.role === 'delivery' ? 'Delivery staff' : user.restaurantName}</span>
      </span>
      <ThemeToggle />
      <form action={logoutAction}>
        <button type="submit" className="grid size-10 place-items-center rounded-xl text-muted hover:bg-chili-50 hover:text-chili-600 dark:hover:bg-chili-500/10" aria-label="Log out"><LogoutIcon /></button>
      </form>
    </div>
  );
}

export function DashboardShell({ user, groups, badge, children }: { user: SessionUser; groups: NavGroup[]; badge: string; children: ReactNode }) {
  const today = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Dhaka' }).format(new Date());
  return (
    <div className="min-h-dvh bg-canvas-2 dark:bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line/10 bg-surface lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-line/10 px-5">
          <Link href="/" aria-label="RestaurantBazar home"><Image src="/brand/header-logo-straight.svg" alt="RestaurantBazar" width={140} height={42} unoptimized className="h-10 w-auto" /></Link>
          <span className="rounded-md bg-cocoa-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-primary-400">{badge}</span>
        </div>
        <div className="flex-1 overflow-y-auto p-3"><SidebarNav groups={groups} /></div>
        <div className="border-t border-line/10 p-3"><UserCard user={user} /></div>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line/10 bg-surface/90 px-4 backdrop-blur-md md:px-8">
          <MobileDashboardNav groups={groups} footer={<UserCard user={user} />} />
          <span className="font-bold text-ink lg:hidden">{badge}</span>
          <span className="ml-auto hidden rounded-xl bg-surface-2 px-3 py-1.5 text-xs font-medium text-muted sm:inline">{today}</span>
          <Link href="/" className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-ink hover:bg-surface-2 max-sm:ml-auto"><StoreIcon width={18} height={18} /> Shop</Link>
          <span className="grid size-9 place-items-center rounded-full bg-primary-500 text-sm font-bold text-cocoa-700" aria-hidden>{user.name.charAt(0).toUpperCase()}</span>
        </header>
        <main id="main" className="mx-auto max-w-[1600px] p-4 md:p-8">
          {user.mustChangePassword && (
            <p role="alert" className="mb-6 rounded-2xl border border-chili-500/30 bg-chili-50 p-4 text-sm text-chili-700 dark:bg-chili-500/10 dark:text-chili-400">
              You are using a demo password. <Link href={`${user.role === 'admin' ? '/admin' : user.role === 'delivery' ? '/delivery' : '/account'}/password`} className="font-bold underline">Change it now</Link> before going live.
            </p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}

export function PageTitle({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatTile({ label, value, hint, tone = 'yellow' }: { label: string; value: string; hint?: string; tone?: 'yellow' | 'red' | 'green' | 'brown' }) {
  const tones = { yellow: 'bg-primary-100 text-cocoa-700 dark:bg-primary-500/15 dark:text-primary-300', red: 'bg-chili-50 text-chili-600 dark:bg-chili-500/15 dark:text-chili-400', green: 'bg-leaf-50 text-leaf-600 dark:bg-leaf-500/15', brown: 'bg-cocoa-50 text-cocoa-600 dark:bg-cocoa-500/30 dark:text-primary-200' };
  return (
    <div className="card p-4 sm:p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">{value}</p>
      {hint && <p className={`mt-2 inline-block rounded-lg px-2 py-0.5 text-xs font-semibold ${tones[tone]}`}>{hint}</p>}
    </div>
  );
}

export function DbNotice() {
  return (
    <div className="card p-6 text-sm">
      <h2 className="text-lg font-extrabold">Database not connected</h2>
      <p className="mt-1 text-muted">Accounts, orders and product management need MySQL. Add <code>DATABASE_URL</code> (or <code>DB_*</code>) to your env file and run <code>npm run db:setup</code>.</p>
    </div>
  );
}
