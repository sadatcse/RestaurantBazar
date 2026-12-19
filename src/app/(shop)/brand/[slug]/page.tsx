import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getBrand } from '@/lib/catalog/repository';
import { PageHeader } from '@/components/shared/PageHeader';
import { ProductListing, parseListParams } from '@/components/shared/ProductListing';
import { unoptimized } from '@/lib/img';
import { JsonLd, abs, breadcrumbLd } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = await getBrand((await params).slug);
  if (!b) return { title: 'Brand not found' };
  return {
    title: `${b.name} products — wholesale price`,
    description: b.description || `Buy ${b.name} products for your restaurant at wholesale prices. ${b.productCount} items with fast delivery across Dhaka.`,
    alternates: { canonical: `/brand/${b.slug}` },
    openGraph: { images: b.logo ? [abs(b.logo)] : undefined },
  };
}

export default async function BrandPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const b = await getBrand(slug);
  if (!b) notFound();
  const q = parseListParams(await searchParams);
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Brands', path: '/brands' }, { name: b.name, path: `/brand/${b.slug}` }]), { '@context': 'https://schema.org', '@type': 'Brand', name: b.name, logo: b.logo ? abs(b.logo) : undefined }]} />
      <PageHeader title={b.name} crumbs={[{ href: '/brands', label: 'Brands' }]}>
        <div className="mt-3 flex items-center gap-4">
          {b.logo && <span className="relative size-16 overflow-hidden rounded-2xl border border-line/10 bg-surface"><Image src={b.logo} alt={`${b.name} logo`} fill sizes="64px" className="object-contain" unoptimized={unoptimized(b.logo)} /></span>}
          <p className="max-w-2xl text-sm text-muted">{b.description || `${b.productCount} ${b.name} products for restaurants, at wholesale prices.`}</p>
        </div>
      </PageHeader>
      <ProductListing query={{ ...q, q: undefined, brand: slug }} basePath={`/brand/${slug}`} lockBrand />
    </>
  );
}
