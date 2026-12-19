import type { Product } from '@/lib/catalog/types';
import type { PublicSettings } from '@/lib/settings/defaults';

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'https://restaurantbazar.com').replace(/\/$/, '');
export const abs = (path: string) => (path.startsWith('http') ? path : `${siteUrl()}${path.startsWith('/') ? '' : '/'}${path}`);

export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
});

export const organizationLd = (s: PublicSettings) => ({
  '@context': 'https://schema.org',
  '@type': ['Organization', 'OnlineStore'],
  name: s.store.name,
  url: siteUrl(),
  logo: abs('/android-chrome-512x512.png'),
  email: s.store.email,
  telephone: s.store.phone,
  address: { '@type': 'PostalAddress', streetAddress: s.store.address, addressLocality: 'Dhaka', addressCountry: 'BD' },
  areaServed: { '@type': 'City', name: 'Dhaka' },
  ...(s.store.facebook ? { sameAs: [s.store.facebook] } : {}),
});

export const websiteLd = (s: PublicSettings) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: s.store.name,
  url: siteUrl(),
  potentialAction: { '@type': 'SearchAction', target: `${siteUrl()}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
});

export const productLd = (p: Product) => {
  const prices = p.variants.map((v) => v.price / 100);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    alternateName: p.nameBn || undefined,
    image: [abs(p.image)],
    description: p.summary || p.description,
    sku: p.variants[0]?.sku,
    category: p.categoryName,
    ...(p.brand ? { brand: { '@type': 'Brand', name: p.brand } } : {}),
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'BDT',
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: p.variants.length,
      availability: p.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: abs(`/product/${p.slug}`),
      seller: { '@type': 'Organization', name: 'RestaurantBazar.com' },
    },
  };
};

export const itemListLd = (products: Product[], name: string) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name,
  itemListElement: products.slice(0, 20).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/product/${p.slug}`), name: p.name })),
});
