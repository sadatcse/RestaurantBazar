'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import type { Category } from '@/lib/catalog/types';
import { ChevronRight, StoreIcon, TagIcon } from '@/components/ui/icons';
import { toneDot } from '@/components/shared/tones';

function containsSlug(c: Category, slug: string): boolean {
  return c.slug === slug || c.children.some((ch) => containsSlug(ch, slug));
}

function Node({ c, depth, active, onNavigate }: { c: Category; depth: number; active: string; onNavigate?: () => void }) {
  const [open, setOpen] = useState(() => containsSlug(c, active) && c.slug !== active ? true : c.slug === active && c.children.length > 0);
  const isActive = c.slug === active;
  return (
    <li>
      <div className={`group flex items-center rounded-xl transition ${isActive ? 'bg-primary-100 dark:bg-primary-500/15' : 'hover:bg-surface-2'}`}>
        <Link href={`/category/${c.slug}`} onClick={onNavigate} aria-current={isActive ? 'page' : undefined}
          className={`flex min-w-0 flex-1 items-center gap-2.5 py-2 text-sm ${depth ? 'pl-3' : 'pl-3'} ${isActive ? 'font-semibold text-cocoa-700 dark:text-primary-300' : 'text-body'}`}>
          {depth === 0 ? <span className={`size-2.5 shrink-0 rounded-full ${toneDot[c.tone]}`} aria-hidden /> : <span className="size-1.5 shrink-0 rounded-full bg-line/30" aria-hidden />}
          <span className="flex-1 leading-tight">{c.name}</span>
        </Link>
        {c.children.length > 0 ? (
          <button type="button" onClick={() => setOpen((o) => !o)} className="grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:text-ink" aria-expanded={open} aria-label={`${open ? 'Hide' : 'Show'} ${c.name} sub-categories`}>
            <ChevronRight width={14} height={14} className={`transition ${open ? 'rotate-90' : ''}`} />
          </button>
        ) : <span className="w-2 shrink-0" />}
      </div>
      {open && c.children.length > 0 && (
        <ul className="ml-4 space-y-0.5 border-l border-line/10 pl-1">
          {c.children.map((ch) => (<Node key={ch.id} c={ch} depth={depth + 1} active={active} onNavigate={onNavigate} />))}
        </ul>
      )}
    </li>
  );
}

export function CategoryNav({ categories, onNavigate }: { categories: Category[]; onNavigate?: () => void }) {
  const path = usePathname();
  const active = path.startsWith('/category/') ? decodeURIComponent(path.split('/')[2] ?? '') : '';
  const item = (on: boolean) => `flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${on ? 'bg-primary-100 font-semibold text-cocoa-700 dark:bg-primary-500/15 dark:text-primary-300' : 'text-body hover:bg-surface-2'}`;
  return (
    <nav aria-label="Product categories">
      <ul className="space-y-0.5">
        <li><Link href="/categories" onClick={onNavigate} className={item(path === '/categories')}><StoreIcon width={18} height={18} className="text-chili-500" /> All categories</Link></li>
        <li><Link href="/brands" onClick={onNavigate} className={item(path.startsWith('/brand'))}><span className="grid size-[18px] place-items-center text-xs font-black text-chili-500">B</span> All brands</Link></li>
        <li><Link href="/offers" onClick={onNavigate} className={item(path === '/offers')}><TagIcon width={18} height={18} className="text-chili-500" /> Offers & bulk deals</Link></li>
      </ul>
      <p className="mb-1 mt-4 px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">Categories</p>
      <ul className="space-y-0.5">
        {categories.map((c) => (<Node key={c.id} c={c} depth={0} active={active} onNavigate={onNavigate} />))}
      </ul>
    </nav>
  );
}
