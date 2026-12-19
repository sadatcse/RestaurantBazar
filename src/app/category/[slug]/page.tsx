import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCategories, getCategory } from '@/lib/catalog/repository';
import { PageHeader } from '@/components/shared/PageHeader';
import { ProductListing, parseListParams } from '@/components/shared/ProductListing';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCategory((await params).slug);
  return c ? { title: c.name, description: `${c.name} for restaurants — ${c.blurb}. Wholesale prices, delivered in Dhaka.`, alternates: { canonical: `/category/${c.slug}` } } : {};
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();
  const q = parseListParams(await searchParams);
  return (
    <>
      <PageHeader title={category.name} titleBn={category.nameBn} crumbs={[{ href: '/products', label: 'Products' }]}>
        <p className="mt-1 text-sm text-muted">{category.blurb}</p>
      </PageHeader>
      <ProductListing query={{ ...q, q: undefined, category: slug }} basePath={`/category/${slug}`} />
    </>
  );
}
