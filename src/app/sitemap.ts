import type { MetadataRoute } from 'next';
import { getAllProductSlugs, getCategories } from '@/lib/catalog/repository';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://restaurantbazar.com';
  const [cats, slugs] = await Promise.all([getCategories(), getAllProductSlugs()]);
  return [
    { url: base, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/products`, changeFrequency: 'daily' },
    ...cats.map((c) => ({ url: `${base}/category/${c.slug}`, changeFrequency: 'daily' as const })),
    ...slugs.map((s) => ({ url: `${base}/product/${s}`, changeFrequency: 'weekly' as const })),
  ];
}
