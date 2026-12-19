import Link from 'next/link';
import { listProducts, getPriceRange, getBrandsInCategory } from '@/lib/catalog/repository';
import type { Category, ProductQuery, SortKey } from '@/lib/catalog/types';
import { ProductGrid } from '@/components/product/ProductGrid';
import { ButtonLink } from '@/components/ui/Button';

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'popular', label: 'Popular' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name A–Z' },
];

type SP = Record<string, string | string[] | undefined>;
const one = (sp: SP, k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined));
const num = (v?: string) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.floor(n) : undefined; };

/** Reads listing filters from the URL (all optional, validated). */
export function parseListParams(sp: SP): ProductQuery {
  const sort = one(sp, 'sort') as SortKey;
  return {
    sort: SORTS.some((s) => s.value === sort) ? sort : 'popular',
    page: num(one(sp, 'page')) ?? 1,
    q: one(sp, 'q')?.slice(0, 100) || undefined,
    brand: one(sp, 'brand')?.slice(0, 80) || undefined,
    minPrice: num(one(sp, 'min')),
    maxPrice: num(one(sp, 'max')),
    inStock: one(sp, 'stock') === '1',
    onSale: one(sp, 'sale') === '1',
  };
}

function toSearch(q: ProductQuery, page?: number) {
  const p = new URLSearchParams();
  if (q.q) p.set('q', q.q);
  if (q.brand) p.set('brand', q.brand);
  if (q.minPrice) p.set('min', String(q.minPrice));
  if (q.maxPrice) p.set('max', String(q.maxPrice));
  if (q.inStock) p.set('stock', '1');
  if (q.onSale) p.set('sale', '1');
  if (q.sort && q.sort !== 'popular') p.set('sort', q.sort);
  if (page && page > 1) p.set('page', String(page));
  const s = p.toString();
  return s ? `?${s}` : '';
}

const box = 'h-10 w-full rounded-xl border border-line/15 bg-surface px-3 text-sm text-ink';

async function FilterPanel({ query, basePath, subcategories, lockBrand }: { query: ProductQuery; basePath: string; subcategories?: Category[]; lockBrand?: boolean }) {
  const [range, brands] = await Promise.all([
    getPriceRange({ category: query.category, brand: query.brand }),
    lockBrand ? Promise.resolve([]) : getBrandsInCategory(query.category),
  ]);
  const active = [query.brand && !lockBrand, query.minPrice, query.maxPrice, query.inStock, query.onSale].filter(Boolean).length;
  return (
    <form method="get" action={basePath} className="space-y-5">
      {query.q && <input type="hidden" name="q" value={query.q} />}
      {query.sort && query.sort !== 'popular' && <input type="hidden" name="sort" value={query.sort} />}
      {subcategories && subcategories.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Sub-categories</legend>
          <ul className="space-y-1">
            {subcategories.map((c) => (
              <li key={c.id}><Link href={`/category/${c.slug}`} className="flex justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-surface-2"><span>{c.name}</span><span className="text-xs text-muted">{c.productCount}</span></Link></li>
            ))}
          </ul>
        </fieldset>
      )}
      <fieldset>
        <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Price (৳{range.min}–৳{range.max})</legend>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="f-min">Minimum price</label>
          <input id="f-min" name="min" type="number" inputMode="numeric" min={0} placeholder={`Min ${range.min}`} defaultValue={query.minPrice} className={box} />
          <span aria-hidden className="text-muted">–</span>
          <label className="sr-only" htmlFor="f-max">Maximum price</label>
          <input id="f-max" name="max" type="number" inputMode="numeric" min={0} placeholder={`Max ${range.max}`} defaultValue={query.maxPrice} className={box} />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[[0, 300], [300, 1000], [1000, 3000], [3000, 0]].map(([lo, hi]) => (
            <Link key={`${lo}-${hi}`} href={`${basePath}${toSearch({ ...query, minPrice: lo || undefined, maxPrice: hi || undefined, page: 1 })}`}
              className="rounded-full border border-line/15 px-2.5 py-1 text-xs hover:border-chili-500 hover:text-chili-600">{hi ? `৳${lo}–${hi}` : `৳${lo}+`}</Link>
          ))}
        </div>
      </fieldset>
      {!lockBrand && brands.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Brand</legend>
          <ul className="max-h-56 space-y-1 overflow-y-auto pr-1">
            <li><label className="flex items-center gap-2 text-sm"><input type="radio" name="brand" value="" defaultChecked={!query.brand} className="accent-chili-500" /> All brands</label></li>
            {brands.map((b) => (
              <li key={b.slug}><label className="flex items-center gap-2 text-sm"><input type="radio" name="brand" value={b.slug} defaultChecked={query.brand === b.slug} className="accent-chili-500" /> <span className="flex-1">{b.name}</span><span className="text-xs text-muted">{b.count}</span></label></li>
            ))}
          </ul>
        </fieldset>
      )}
      <fieldset className="space-y-2">
        <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Availability</legend>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="stock" value="1" defaultChecked={query.inStock} className="accent-chili-500" /> In stock only</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="sale" value="1" defaultChecked={query.onSale} className="accent-chili-500" /> On discount</label>
      </fieldset>
      <div className="flex gap-2">
        <button type="submit" className="h-10 flex-1 rounded-xl bg-chili-500 text-sm font-bold text-white hover:bg-chili-600">Apply filters</button>
        {active > 0 && <Link href={`${basePath}${query.q ? `?q=${encodeURIComponent(query.q)}` : ''}`} className="grid h-10 place-items-center rounded-xl border border-line/15 px-3 text-sm font-semibold hover:bg-surface-2">Clear</Link>}
      </div>
    </form>
  );
}

export async function ProductListing({ query, basePath, subcategories, lockBrand }: { query: ProductQuery; basePath: string; subcategories?: Category[]; lockBrand?: boolean }) {
  const res = await listProducts({ limit: 24, ...query });
  const filterCount = [query.brand && !lockBrand, query.minPrice, query.maxPrice, query.inStock, query.onSale].filter(Boolean).length;
  return (
    <div className="grid gap-6 xl:grid-cols-[230px_1fr]">
      <div className="xl:sticky xl:top-32 xl:self-start">
        <details className="card group p-4 xl:hidden" open={false}>
          <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-ink">Filters {filterCount > 0 && `(${filterCount})`}<span className="text-xs text-muted group-open:hidden">Show</span><span className="hidden text-xs text-muted group-open:inline">Hide</span></summary>
          <div className="mt-4"><FilterPanel query={query} basePath={basePath} subcategories={subcategories} lockBrand={lockBrand} /></div>
        </details>
        <div className="card hidden p-4 xl:block"><FilterPanel query={query} basePath={basePath} subcategories={subcategories} lockBrand={lockBrand} /></div>
      </div>
      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted" aria-live="polite"><b className="text-ink">{res.total}</b> products</p>
          <nav aria-label="Sort" className="flex flex-wrap gap-1.5">
            {SORTS.map((s) => (
              <Link key={s.value} href={`${basePath}${toSearch({ ...query, sort: s.value, page: 1 })}`} aria-current={(query.sort ?? 'popular') === s.value ? 'true' : undefined}
                className="rounded-full border border-line/15 px-3 py-1.5 text-xs font-medium hover:border-chili-500 aria-[current=true]:border-chili-500 aria-[current=true]:bg-chili-500 aria-[current=true]:text-white">{s.label}</Link>
            ))}
          </nav>
        </div>
        {res.items.length ? (
          <ProductGrid products={res.items} />
        ) : (
          <div className="card grid place-items-center gap-3 p-12 text-center">
            <p className="text-lg font-bold text-ink">No products found</p>
            <p className="text-sm text-muted">Try fewer filters or another word.</p>
            <ButtonLink href={basePath}>Clear filters</ButtonLink>
          </div>
        )}
        {res.totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-2">
            {res.page > 1 && <Link className="rounded-xl border border-line/15 px-4 py-2 text-sm font-semibold hover:bg-surface-2" href={`${basePath}${toSearch(query, res.page - 1)}`}>← Previous</Link>}
            <span className="px-3 text-sm text-muted">Page {res.page} of {res.totalPages}</span>
            {res.page < res.totalPages && <Link className="rounded-xl border border-line/15 px-4 py-2 text-sm font-semibold hover:bg-surface-2" href={`${basePath}${toSearch(query, res.page + 1)}`}>Next →</Link>}
          </nav>
        )}
      </div>
    </div>
  );
}
