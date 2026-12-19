import type { Metadata } from 'next';
import { listProducts } from '@/lib/catalog/repository';
import { PageHeader } from '@/components/shared/PageHeader';
import { ProductGrid } from '@/components/product/ProductGrid';

export const metadata: Metadata = { title: 'Offers' };
export const revalidate = 300;

export default async function OffersPage() {
  const all = await listProducts({ limit: 60 });
  const deals = all.items.filter((p) => p.variants.some((v) => v.mrp && v.mrp > v.price));
  return (
    <>
      <PageHeader title="Offers & discounts" titleBn="অফার" />
      <ProductGrid products={deals} />
    </>
  );
}
