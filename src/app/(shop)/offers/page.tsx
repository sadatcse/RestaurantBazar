import type { Metadata } from 'next';
import { PageHeader } from '@/components/shared/PageHeader';
import { ProductListing, parseListParams } from '@/components/shared/ProductListing';

export const metadata: Metadata = {
  title: 'Offers & bulk deals',
  description: 'Discounted restaurant supplies and bulk-price deals: buy more, pay less per unit. Delivered across Dhaka.',
  alternates: { canonical: '/offers' },
};

export default async function OffersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = parseListParams(await searchParams);
  return (
    <>
      <PageHeader title="Offers & bulk deals" titleBn="অফার ও বাল্ক ডিল"><p className="mt-1 text-sm text-muted">Discounted items. Look for the green “Bulk deal” badge for lower prices on larger quantities.</p></PageHeader>
      <ProductListing query={{ ...q, q: undefined, onSale: true }} basePath="/offers" />
    </>
  );
}
