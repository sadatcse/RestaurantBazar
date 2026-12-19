import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getBrands } from '@/lib/catalog/repository';
import { PageHeader } from '@/components/shared/PageHeader';
import { unoptimized } from '@/lib/img';
import { JsonLd, breadcrumbLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'All brands',
  description: 'Shop restaurant supplies by brand — American Garden, Nurani, Maggi, Kikkoman, Red Cow, Nestlé and more, at wholesale prices in Dhaka.',
  alternates: { canonical: '/brands' },
};

export default async function BrandsPage() {
  const brands = (await getBrands()).filter((b) => b.productCount > 0);
  const groups = new Map<string, typeof brands>();
  for (const b of brands) { const k = /[a-z]/i.test(b.name[0]) ? b.name[0].toUpperCase() : '#'; groups.set(k, [...(groups.get(k) ?? []), b]); }
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Brands', path: '/brands' }])} />
      <PageHeader title="All brands" titleBn="সব ব্র্যান্ড"><p className="mt-1 text-sm text-muted">{brands.length} brands</p></PageHeader>
      <nav aria-label="Jump to letter" className="mb-6 flex flex-wrap gap-1.5">
        {[...groups.keys()].map((k) => (<a key={k} href={`#brand-${k}`} className="grid size-8 place-items-center rounded-lg border border-line/15 text-sm font-semibold hover:border-chili-500 hover:text-chili-600">{k}</a>))}
      </nav>
      <div className="space-y-8">
        {[...groups.entries()].map(([k, list]) => (
          <section key={k} id={`brand-${k}`} aria-labelledby={`bh-${k}`} className="scroll-mt-32">
            <h2 id={`bh-${k}`} className="mb-3 text-xl font-extrabold">{k}</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
              {list.map((b) => (
                <li key={b.id}>
                  <Link href={`/brand/${b.slug}`} className="card flex h-full flex-col items-center gap-2 p-4 text-center transition hover:-translate-y-0.5 hover:shadow-md">
                    <span className="relative size-20 overflow-hidden rounded-2xl bg-surface-2">{b.logo && <Image src={b.logo} alt="" fill sizes="80px" className="object-contain" unoptimized={unoptimized(b.logo)} />}</span>
                    <span className="text-sm font-bold text-ink">{b.name}</span>
                    <span className="text-xs text-muted">{b.productCount} products</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
