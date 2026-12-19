'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Category } from '@/lib/catalog/types';
import { ChevronRight, StoreIcon, TagIcon } from '@/components/ui/icons';
import { toneDot } from '@/components/shared/tones';

export function CategoryNav({ categories, onNavigate }: { categories: Category[]; onNavigate?: () => void }) {
  const path = usePathname();
  const item = (active: boolean) =>
    `group flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${active ? 'bg-primary-100 font-semibold text-cocoa-700 dark:bg-primary-500/15 dark:text-primary-300' : 'text-body hover:bg-surface-2'}`;
  return (
    <nav aria-label="Product categories">
      <ul className="space-y-0.5">
        <li><Link href="/products" onClick={onNavigate} className={item(path === '/products')}><StoreIcon width={18} height={18} className="text-chili-500" /> All products</Link></li>
        <li><Link href="/offers" onClick={onNavigate} className={item(path === '/offers')}><TagIcon width={18} height={18} className="text-chili-500" /> Offers</Link></li>
      </ul>
      <p className="mb-1 mt-4 px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">Categories</p>
      <ul className="space-y-0.5">
        {categories.map((c) => {
          const active = path === `/category/${c.slug}`;
          return (
            <li key={c.slug}>
              <Link href={`/category/${c.slug}`} onClick={onNavigate} className={item(active)} aria-current={active ? 'page' : undefined}>
                <span className={`size-2.5 shrink-0 rounded-full ${toneDot[c.tone]}`} aria-hidden />
                <span className="flex-1 leading-tight">{c.name}</span>
                <ChevronRight width={14} height={14} className="text-muted opacity-0 transition group-hover:opacity-100" />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
