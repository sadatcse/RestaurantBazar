import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCategory, getProduct, listProducts } from '@/lib/catalog/repository';
import { getPublicSettings } from '@/lib/server/settings';
import { formatTk } from '@/lib/money';
import { unoptimized } from '@/lib/img';
import { JsonLd, abs, breadcrumbLd, productLd } from '@/lib/seo';
import { PageHeader } from '@/components/shared/PageHeader';
import { BuyBox } from '@/components/product/BuyBox';
import { ProductRail } from '@/components/product/ProductRail';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ClockIcon, TruckIcon, WalletIcon } from '@/components/ui/icons';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return { title: 'Product not found' };
  const from = Math.min(...p.variants.map((v) => v.price));
  return {
    title: `${p.name}${p.brand ? ` — ${p.brand}` : ''}`,
    description: `${p.summary} From ${formatTk(from)}. ${p.nameBn}. Wholesale price for restaurants with delivery in Dhaka.`.slice(0, 300),
    keywords: [p.name, p.nameBn, p.brand, p.categoryName, ...p.tags].filter(Boolean),
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { type: 'website', title: p.name, description: p.summary, images: [{ url: abs(p.image), alt: p.name }] },
    twitter: { card: 'summary_large_image', title: p.name, description: p.summary, images: [abs(p.image)] },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const [cat, related, settings] = await Promise.all([getCategory(product.category), listProducts({ category: product.category, limit: 13 }), getPublicSettings()]);
  const others = related.items.filter((p) => p.id !== product.id).slice(0, 12);
  const trail = cat ? [...cat.ancestors, cat.category] : [];
  const crumbs = trail.map((c) => ({ href: `/category/${c.slug}`, label: c.name }));

  return (
    <>
      <JsonLd data={[productLd(product), breadcrumbLd([{ name: 'Home', path: '/' }, ...crumbs.map((c) => ({ name: c.label, path: c.href })), { name: product.name, path: `/product/${product.slug}` }])]} />
      <PageHeader title={product.name} crumbs={crumbs} />
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-line/10 bg-surface-2">
          <Image src={product.image} alt={product.name} fill priority sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" unoptimized={unoptimized(product.image)} />
          {product.demo && <span className="absolute left-4 top-4 rounded-lg bg-cocoa-600 px-2 py-1 text-xs font-bold text-primary-400">DEMO PRODUCT</span>}
        </div>
        <div>
          {product.brand && <Link href={`/brand/${product.brandSlug}`} className="eyebrow hover:underline">{product.brand}</Link>}
          <p className="mt-1 font-bn text-lg text-muted" lang="bn">{product.nameBn}</p>
          <p className="mt-3 text-body">{product.summary}</p>
          <div className="mt-6"><BuyBox product={product} /></div>
          <ul className="mt-6 grid gap-2 sm:grid-cols-3">
            {[
              { icon: TruckIcon, t: 'Delivery in Dhaka', s: `Free over ${formatTk(settings.delivery.freeDeliveryFrom)}` },
              { icon: ClockIcon, t: 'Same / next day', s: `Order by ${settings.delivery.sameDayCutoff}` },
              { icon: WalletIcon, t: 'Easy payment', s: 'Cash, bKash, Nagad, card' },
            ].map(({ icon: Icon, t, s }) => (
              <li key={t} className="flex items-center gap-2 rounded-xl bg-canvas-2 p-3 text-xs dark:bg-surface-2"><Icon className="shrink-0 text-chili-500" /><span><b className="block text-ink">{t}</b>{s}</span></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <section className="card p-5 sm:p-6" aria-labelledby="desc-h">
          <h2 id="desc-h" className="text-lg font-extrabold">Description</h2>
          <p className="mt-3 leading-relaxed">{product.description}</p>
          {product.tags.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {product.tags.filter((t) => t !== 'demo').map((t) => (<li key={t}><Link href={`/search?q=${encodeURIComponent(t)}`} className="rounded-full bg-surface-2 px-3 py-1 text-xs text-muted hover:text-chili-600">#{t}</Link></li>))}
            </ul>
          )}
        </section>
        <section className="card p-5 sm:p-6" aria-labelledby="det-h">
          <h2 id="det-h" className="text-lg font-extrabold">Details</h2>
          <table className="mt-3 w-full text-sm">
            <tbody className="divide-y divide-line/10">
              {Object.entries(product.details).map(([k, v]) => (<tr key={k}><th scope="row" className="w-1/3 py-2 pr-3 text-left align-top font-medium text-muted">{k}</th><td className="py-2 text-ink">{v}</td></tr>))}
              {product.origin && !product.details.Origin && <tr><th scope="row" className="py-2 pr-3 text-left font-medium text-muted">Origin</th><td className="py-2 text-ink">{product.origin}</td></tr>}
              <tr><th scope="row" className="py-2 pr-3 text-left font-medium text-muted">Category</th><td className="py-2"><Link href={`/category/${product.category}`} className="text-chili-600 hover:underline">{product.categoryName}</Link></td></tr>
              <tr><th scope="row" className="py-2 pr-3 text-left font-medium text-muted">SKU</th><td className="py-2 text-ink">{product.variants.map((v) => v.sku).join(', ')}</td></tr>
            </tbody>
          </table>
        </section>
      </div>

      {others.length > 0 && (
        <section className="mt-10" aria-labelledby="rel-h">
          <SectionHeading id="rel-h" title="You may also need" href={`/category/${product.category}`} />
          <ProductRail products={others} label="Related products" />
        </section>
      )}
    </>
  );
}
