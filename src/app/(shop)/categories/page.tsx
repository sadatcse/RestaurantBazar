import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getCategoryTree } from '@/lib/catalog/repository';
import { PageHeader } from '@/components/shared/PageHeader';
import { toneClass } from '@/components/shared/tones';
import { unoptimized } from '@/lib/img';
import { JsonLd, breadcrumbLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'All categories',
  description: 'Browse every restaurant supply category: sauces, cheese, rice, oil, spices, frozen food, fresh vegetables, drinks and packaging.',
  alternates: { canonical: '/categories' },
};

export default async function CategoriesPage() {
  const tree = await getCategoryTree();
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'All categories', path: '/categories' }])} />
      <PageHeader title="All categories" titleBn="সব ক্যাটাগরি" />
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {tree.map((c) => (
          <section key={c.id} className="card overflow-hidden" aria-labelledby={`cat-${c.id}`}>
            <Link href={`/category/${c.slug}`} className={`flex items-center gap-4 p-4 ${toneClass[c.tone]}`}>
              {c.image && <span className="relative size-16 shrink-0 overflow-hidden rounded-xl shadow"><Image src={c.image} alt="" fill sizes="64px" className="object-cover" unoptimized={unoptimized(c.image)} /></span>}
              <span>
                <span id={`cat-${c.id}`} className="block text-lg font-extrabold text-ink">{c.name}</span>
                <span className="block font-bn text-sm text-muted" lang="bn">{c.nameBn}</span>
                <span className="text-xs text-muted">{c.productCount} products</span>
              </span>
            </Link>
            {c.children.length > 0 && (
              <ul className="grid grid-cols-2 gap-1 p-3">
                {c.children.map((ch) => (
                  <li key={ch.id}>
                    <Link href={`/category/${ch.slug}`} className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-surface-2">
                      <span className="truncate">{ch.name}</span><span className="text-xs text-muted">{ch.productCount}</span>
                    </Link>
                    {ch.children.length > 0 && (
                      <ul className="ml-3 border-l border-line/10 pl-2">
                        {ch.children.map((g) => (<li key={g.id}><Link href={`/category/${g.slug}`} className="block truncate rounded px-2 py-1 text-xs text-muted hover:text-chili-600">{g.name}</Link></li>))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
