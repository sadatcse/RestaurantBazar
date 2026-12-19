import type { Metadata } from 'next';
import Link from 'next/link';
import { getCategories } from '@/lib/catalog/repository';
import { PageHeader } from '@/components/shared/PageHeader';
import { ProductListing, parseListParams } from '@/components/shared/ProductListing';

export const metadata: Metadata = { title: 'All products', alternates: { canonical: '/products' } };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = parseListParams(await searchParams);
  const categories = await getCategories();
  return (
    <>
      <PageHeader title="All products" titleBn="সব পণ্য" />
      <ul className="no-scrollbar -mx-1 mb-5 flex gap-2 overflow-x-auto px-1">
        {categories.map((c) => (
          <li key={c.slug} className="shrink-0">
            <Link href={`/category/${c.slug}`} className="inline-block rounded-full border border-line/15 bg-surface px-4 py-2 text-sm font-medium hover:border-chili-500 hover:text-chili-600">{c.name}</Link>
          </li>
        ))}
      </ul>
      <ProductListing query={{ ...q, q: undefined }} basePath="/products" />
    </>
  );
}
