import type { Metadata } from 'next';
import Link from 'next/link';
import { getCategoryTree } from '@/lib/catalog/repository';
import { PageHeader } from '@/components/shared/PageHeader';
import { ProductListing, parseListParams } from '@/components/shared/ProductListing';

export const metadata: Metadata = {
  title: 'All products — wholesale restaurant supplies',
  description: 'Every product we deliver to Dhaka restaurants: sauces, cheese, rice, oil, spices, frozen food, fresh vegetables, drinks and packaging, with bulk prices.',
  alternates: { canonical: '/products' },
};

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = parseListParams(await searchParams);
  const tree = await getCategoryTree();
  return (
    <>
      <PageHeader title="All products" titleBn="সব পণ্য" />
      <ul className="no-scrollbar -mx-1 mb-5 flex gap-2 overflow-x-auto px-1">
        {tree.map((c) => (
          <li key={c.id} className="shrink-0"><Link href={`/category/${c.slug}`} className="inline-block rounded-full border border-line/15 bg-surface px-4 py-2 text-sm font-medium hover:border-chili-500 hover:text-chili-600">{c.name}</Link></li>
        ))}
      </ul>
      <ProductListing query={{ ...q, q: undefined }} basePath="/products" />
    </>
  );
}
