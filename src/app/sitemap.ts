import type { MetadataRoute } from 'next';
import { flattenTree, getAllProductSlugs, getBrands, getCategoryTree } from '@/lib/catalog/repository';
import { siteUrl } from '@/lib/seo';
import { legalLinks } from '@/components/legal/links';

export const dynamic = 'force-dynamic';
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [tree, brands, products] = await Promise.all([getCategoryTree(), getBrands(), getAllProductSlugs()]);
  return [
    { url: base, changeFrequency: 'daily', priority: 1 },
    ...['/products', '/categories', '/brands', '/offers'].map((p) => ({ url: `${base}${p}`, changeFrequency: 'daily' as const, priority: 0.8 })),
    ...flattenTree(tree).map((c) => ({ url: `${base}/category/${c.slug}`, changeFrequency: 'daily' as const, priority: c.depth ? 0.6 : 0.7 })),
    ...brands.filter((b) => b.productCount > 0).map((b) => ({ url: `${base}/brand/${b.slug}`, changeFrequency: 'weekly' as const, priority: 0.5 })),
    ...products.map((p) => ({ url: `${base}/product/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...[...legalLinks.map((l) => l.href), '/track-order'].map((p) => ({ url: `${base}${p}`, changeFrequency: 'yearly' as const, priority: 0.2 })),
  ];
}
