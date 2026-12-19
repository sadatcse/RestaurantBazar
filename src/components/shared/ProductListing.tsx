import Link from 'next/link';
import { Suspense } from 'react';
import { listProducts } from '@/lib/catalog/repository';
import type { ProductQuery, SortKey } from '@/lib/catalog/types';
import { ProductGrid } from '@/components/product/ProductGrid';
import { SortSelect } from './SortSelect';
import { ButtonLink } from '@/components/ui/Button';

const SORTS: SortKey[] = ['popular', 'price-asc', 'price-desc', 'name'];

export function parseListParams(sp: Record<string, string | string[] | undefined>): Pick<ProductQuery, 'sort' | 'page' | 'q'> {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined));
  const sort = one('sort') as SortKey;
  return { sort: SORTS.includes(sort) ? sort : 'popular', page: Math.max(1, Number(one('page')) || 1), q: one('q')?.slice(0, 100) };
}

export async function ProductListing({ query, basePath }: { query: ProductQuery; basePath: string }) {
  const res = await listProducts({ limit: 24, ...query });
  const link = (page: number) => {
    const p = new URLSearchParams();
    if (query.q) p.set('q', query.q);
    if (query.sort && query.sort !== 'popular') p.set('sort', query.sort);
    if (page > 1) p.set('page', String(page));
    const s = p.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite"><b className="text-ink">{res.total}</b> products</p>
        <Suspense><SortSelect /></Suspense>
      </div>
      {res.items.length ? (
        <ProductGrid products={res.items} />
      ) : (
        <div className="card grid place-items-center gap-3 p-12 text-center">
          <p className="text-lg font-bold text-ink">No products found</p>
          <p className="text-sm text-muted">Try another word, or browse all products.</p>
          <ButtonLink href="/products">Browse all products</ButtonLink>
        </div>
      )}
      {res.totalPages > 1 && (
        <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-2">
          {res.page > 1 && <Link className="rounded-xl border border-line/15 px-4 py-2 text-sm font-semibold hover:bg-surface-2" href={link(res.page - 1)}>← Previous</Link>}
          <span className="px-3 text-sm text-muted">Page {res.page} of {res.totalPages}</span>
          {res.page < res.totalPages && <Link className="rounded-xl border border-line/15 px-4 py-2 text-sm font-semibold hover:bg-surface-2" href={link(res.page + 1)}>Next →</Link>}
        </nav>
      )}
    </div>
  );
}
