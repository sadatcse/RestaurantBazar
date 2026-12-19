'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { MenuIcon } from '@/components/ui/icons';
import { Drawer } from '@/components/modals/Drawer';

export interface NavItem { href: string; label: string; icon: ReactNode; exact?: boolean }
export interface NavGroup { title: string; items: NavItem[] }

function NavList({ groups, onNavigate }: { groups: NavGroup[]; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Dashboard">
      {groups.map((g) => (
        <div key={g.title} className="mb-5">
          <p className="mb-1 px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">{g.title}</p>
          <ul className="space-y-0.5">
            {g.items.map((i) => {
              const active = i.exact ? path === i.href : path === i.href || path.startsWith(`${i.href}/`);
              return (
                <li key={i.href}>
                  <Link href={i.href} onClick={onNavigate} aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${active ? 'bg-primary-100 font-semibold text-cocoa-700 dark:bg-primary-500/15 dark:text-primary-300' : 'text-body hover:bg-surface-2'}`}>
                    <span className={active ? 'text-chili-500' : 'text-muted'}>{i.icon}</span>{i.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function SidebarNav({ groups }: { groups: NavGroup[] }) {
  return <NavList groups={groups} />;
}

export function MobileDashboardNav({ groups, footer }: { groups: NavGroup[]; footer: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-xl text-ink hover:bg-surface-2 lg:hidden" aria-label="Open menu"><MenuIcon /></button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Menu" side="left" footer={footer}>
        <div className="p-3"><NavList groups={groups} onNavigate={() => setOpen(false)} /></div>
      </Drawer>
    </>
  );
}
