import type { Metadata } from 'next';
import { PageHeader } from '@/components/shared/PageHeader';
import { ProductListing, parseListParams } from '@/components/shared/ProductListing';

export const metadata: Metadata = { title: 'Search', robots: { index: false, follow: true } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = parseListParams(await searchParams);
  return (
    <>
      <PageHeader title={q.q ? `Results for “${q.q}”` : 'Search'} />
      <ProductListing query={q} basePath="/search" />
    </>
  );
}
