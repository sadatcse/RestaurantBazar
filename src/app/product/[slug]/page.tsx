import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getAllProductSlugs, getCategory, getProduct, listProducts } from '@/lib/catalog/repository';
import { PageHeader } from '@/components/shared/PageHeader';
import { BuyBox } from '@/components/product/BuyBox';
import { ProductRail } from '@/components/product/ProductRail';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ClockIcon, TruckIcon, WalletIcon } from '@/components/ui/icons';

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 300;

export async function generateStaticParams() {
  return (await getAllProductSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return { title: p.name, description: p.summary, alternates: { canonical: `/product/${p.slug}` }, openGraph: { images: [p.image] } };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const [category, related] = await Promise.all([getCategory(product.category), listProducts({ category: product.category, limit: 13 })]);
  const others = related.items.filter((p) => p.id !== product.id).slice(0, 12);
  const prices = product.variants.map((v) => v.price / 100);
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: product.name, image: product.image, brand: { '@type': 'Brand', name: product.brand },
    description: product.summary, sku: product.variants[0].sku,
    offers: { '@type': 'AggregateOffer', priceCurrency: 'BDT', lowPrice: Math.min(...prices), highPrice: Math.max(...prices), availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <PageHeader title={product.name} crumbs={category ? [{ href: `/category/${category.slug}`, label: category.name }] : []} />
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-line/10 bg-surface-2">
          <Image src={product.image} alt={product.name} fill priority sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" unoptimized={product.image.endsWith('.svg')} />
          {product.demo && <span className="absolute left-4 top-4 rounded-lg bg-cocoa-600 px-2 py-1 text-xs font-bold text-primary-400">DEMO PRODUCT</span>}
        </div>
        <div>
          <p className="eyebrow">{product.brand}</p>
          <p className="mt-1 font-bn text-lg text-muted" lang="bn">{product.nameBn}</p>
          <p className="mt-3 text-body">{product.summary}</p>
          <div className="mt-6"><BuyBox product={product} /></div>
          <ul className="mt-6 grid gap-2 sm:grid-cols-3">
            {[
              { icon: TruckIcon, t: 'Delivery in Dhaka', s: 'Free over ৳3,000' },
              { icon: ClockIcon, t: 'Next-morning', s: 'Order by 10 PM' },
              { icon: WalletIcon, t: 'Pay on delivery', s: 'Cash / bKash / Nagad' },
            ].map(({ icon: Icon, t, s }) => (
              <li key={t} className="flex items-center gap-2 rounded-xl bg-canvas-2 p-3 text-xs dark:bg-surface-2">
                <Icon className="shrink-0 text-chili-500" /><span><b className="block text-ink">{t}</b>{s}</span>
              </li>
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
              {product.tags.map((t) => (<li key={t} className="rounded-full bg-surface-2 px-3 py-1 text-xs text-muted">#{t}</li>))}
            </ul>
          )}
        </section>
        <section className="card p-5 sm:p-6" aria-labelledby="det-h">
          <h2 id="det-h" className="text-lg font-extrabold">Details</h2>
          <table className="mt-3 w-full text-sm">
            <tbody className="divide-y divide-line/10">
              {Object.entries(product.details).map(([k, v]) => (
                <tr key={k}><th scope="row" className="w-1/3 py-2 pr-3 text-left align-top font-medium text-muted">{k}</th><td className="py-2 text-ink">{v}</td></tr>
              ))}
              <tr><th scope="row" className="py-2 pr-3 text-left font-medium text-muted">SKU</th><td className="py-2 text-ink">{product.variants.map((v) => v.sku).join(', ')}</td></tr>
            </tbody>
          </table>
        </section>
      </div>

      {others.length > 0 && (
        <section className="mt-10" aria-labelledby="rel-h">
          <SectionHeading id="rel-h" title="You may also need" href={category ? `/category/${category.slug}` : undefined} />
          <ProductRail products={others} label="Related products" />
        </section>
      )}
    </>
  );
}
