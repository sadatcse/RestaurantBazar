import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCategory } from '@/lib/catalog/repository';
import { PageHeader } from '@/components/shared/PageHeader';
import { ProductListing, parseListParams } from '@/components/shared/ProductListing';
import { unoptimized } from '@/lib/img';
import { JsonLd, abs, breadcrumbLd } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const hit = await getCategory((await params).slug);
  if (!hit) return { title: 'Category not found' };
  const c = hit.category;
  const filtered = Object.keys(await searchParams).length > 0;
  return {
    title: `${c.name} — wholesale for restaurants`,
    description: `Buy ${c.name.toLowerCase()} (${c.nameBn}) for your restaurant at wholesale prices: ${c.blurb}. ${c.productCount} products, bulk discounts and fast delivery in Dhaka.`,
    alternates: { canonical: `/category/${c.slug}` },
    openGraph: { title: `${c.name} | RestaurantBazar`, images: c.image ? [abs(c.image)] : undefined },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const hit = await getCategory(slug);
  if (!hit) notFound();
  const { category: c, ancestors } = hit;
  const q = parseListParams(await searchParams);
  const crumbs = [{ href: '/categories', label: 'Categories' }, ...ancestors.map((a) => ({ href: `/category/${a.slug}`, label: a.name }))];
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, ...crumbs.map((x) => ({ name: x.label, path: x.href })), { name: c.name, path: `/category/${c.slug}` }])} />
      <PageHeader title={c.name} titleBn={c.nameBn} crumbs={crumbs}>
        <p className="mt-1 text-sm text-muted">{c.blurb} · {c.productCount} products</p>
      </PageHeader>
      {c.children.length > 0 && (
        <ul className="no-scrollbar -mx-1 mb-6 flex gap-3 overflow-x-auto px-1 pb-1">
          {c.children.map((ch) => (
            <li key={ch.id} className="shrink-0">
              <Link href={`/category/${ch.slug}`} className="flex w-36 flex-col items-center gap-2 rounded-2xl border border-line/10 bg-surface p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-chili-400">
                <span className="relative size-16 overflow-hidden rounded-xl bg-surface-2">{ch.image && <Image src={ch.image} alt="" fill sizes="64px" className="object-cover" unoptimized={unoptimized(ch.image)} />}</span>
                <span className="text-xs font-semibold leading-tight text-ink">{ch.name}</span>
                <span className="text-[11px] text-muted">{ch.productCount} items</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <ProductListing query={{ ...q, q: undefined, category: slug }} basePath={`/category/${slug}`} subcategories={c.children} />
    </>
  );
}
