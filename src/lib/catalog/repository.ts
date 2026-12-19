import 'server-only';
import { unstable_cache } from 'next/cache';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import type { Brand, Category, Page, PriceTier, Product, ProductQuery, SortKey, Tone, Variant } from './types';

/**
 * Catalog reads for the storefront. Results are cached (tag "catalog", 5 minutes) and the
 * admin panel clears the tag after every change, so edits show up immediately.
 */
export const CATALOG_TAG = 'catalog';
const MAX_LIMIT = 60;
const cacheOpts = { tags: [CATALOG_TAG], revalidate: 300 };

function db() {
  const pool = getPool();
  if (!pool) throw new Error('Database is not configured. Set DATABASE_URL (or DB_*) and run npm run db:setup.');
  return pool;
}

const json = <T,>(v: unknown, fallback: T): T => {
  if (v == null) return fallback;
  if (typeof v === 'string') { try { return JSON.parse(v) as T; } catch { return fallback; } }
  return v as T;
};

// ───────────────────────────── categories ─────────────────────────────

async function loadCategoryTree(includeInactive: boolean): Promise<Category[]> {
  const pool = db();
  const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM categories ORDER BY sort_order, name');
  const [counts] = await pool.query<RowDataPacket[]>('SELECT category_id, COUNT(*) n FROM products WHERE is_active = 1 GROUP BY category_id');
  const direct = new Map(counts.map((r) => [r.category_id as number, Number(r.n)]));
  const nodes = new Map<number, Category>();
  for (const r of rows) {
    nodes.set(r.id, {
      id: r.id, parentId: r.parent_id, slug: r.slug, name: r.name, nameBn: r.name_bn, blurb: r.blurb, image: r.image,
      tone: (r.tone as Tone) ?? 'cream', sortOrder: r.sort_order, isActive: !!r.is_active, productCount: direct.get(r.id) ?? 0, children: [],
    });
  }
  const roots: Category[] = [];
  for (const n of nodes.values()) {
    if (!includeInactive && !n.isActive) continue;
    const parent = n.parentId ? nodes.get(n.parentId) : undefined;
    if (parent) parent.children.push(n);
    else if (!n.parentId) roots.push(n);
  }
  const visible = (c: Category): boolean => includeInactive || c.isActive;
  const total = (c: Category): number => {
    c.children = c.children.filter(visible);
    c.productCount += c.children.reduce((s, ch) => s + total(ch), 0);
    return c.productCount;
  };
  roots.forEach(total);
  return roots.filter(visible);
}

/** Active category tree with product counts (including sub-categories). */
export const getCategoryTree = unstable_cache(() => loadCategoryTree(false), ['category-tree-v2'], cacheOpts);

/** Full tree including inactive categories (admin). */
export const getCategoryTreeAll = () => loadCategoryTree(true);

export function flattenTree(tree: Category[], depth = 0, out: (Category & { depth: number })[] = []) {
  for (const c of tree) { out.push({ ...c, depth }); flattenTree(c.children, depth + 1, out); }
  return out;
}

/** Top-level categories (kept for older callers). */
export async function getCategories(): Promise<Category[]> {
  return getCategoryTree();
}

/** A category with its breadcrumb path and the ids of it and all its descendants. */
export async function getCategory(slug: string) {
  const tree = await getCategoryTree();
  const walk = (list: Category[], path: Category[]): { category: Category; ancestors: Category[] } | null => {
    for (const c of list) {
      if (c.slug === slug) return { category: c, ancestors: path };
      const hit = walk(c.children, [...path, c]);
      if (hit) return hit;
    }
    return null;
  };
  const hit = walk(tree, []);
  if (!hit) return null;
  const ids: number[] = [];
  const collect = (c: Category) => { ids.push(c.id); c.children.forEach(collect); };
  collect(hit.category);
  return { ...hit, ids };
}

async function activeCategoryIds() {
  const ids: number[] = [];
  const collect = (c: Category) => { ids.push(c.id); c.children.forEach(collect); };
  (await getCategoryTree()).forEach(collect);
  return ids;
}

// ───────────────────────────── brands ─────────────────────────────

async function loadBrands(includeInactive: boolean): Promise<Brand[]> {
  const [rows] = await db().query<RowDataPacket[]>(
    `SELECT b.*, (SELECT COUNT(*) FROM products p WHERE p.brand_id = b.id AND p.is_active = 1) AS product_count
     FROM brands b ${includeInactive ? '' : 'WHERE b.is_active = 1'} ORDER BY b.sort_order, b.name`,
  );
  return rows.map((r) => ({ id: r.id, slug: r.slug, name: r.name, logo: r.logo, description: r.description, isFeatured: !!r.is_featured, isActive: !!r.is_active, productCount: Number(r.product_count) }));
}

export const getBrands = unstable_cache(() => loadBrands(false), ['brands-v1'], cacheOpts);
export const getBrandsAll = () => loadBrands(true);
export async function getBrand(slug: string) {
  return (await getBrands()).find((b) => b.slug === slug) ?? null;
}

// ───────────────────────────── products ─────────────────────────────

interface ProductRow extends RowDataPacket {
  id: string; slug: string; name: string; name_bn: string; brand_name: string | null; brand_slug: string | null; category_slug: string; category_name: string;
  image: string; summary: string; description: string; details: unknown; tags: unknown; origin: string; min_order: number; order_step: number;
  max_order: number | null; track_stock: number; in_stock: number; is_featured: number; is_demo: number;
}

export const PRODUCT_COLS = `p.id, p.slug, p.name, p.name_bn, b.name AS brand_name, b.slug AS brand_slug, c.slug AS category_slug, c.name AS category_name,
  p.image, p.summary, p.description, p.details, p.tags, p.origin, p.min_order, p.order_step, p.max_order, p.track_stock, p.in_stock, p.is_featured, p.is_demo`;
export const PRODUCT_FROM = 'products p JOIN categories c ON c.id = p.category_id LEFT JOIN brands b ON b.id = p.brand_id';

export async function attachVariants(rows: ProductRow[] | RowDataPacket[]): Promise<Product[]> {
  if (!rows.length) return [];
  const pool = db();
  const [vrows] = await pool.query<RowDataPacket[]>(
    'SELECT id, product_id, sku, label, price, mrp, stock FROM product_variants WHERE product_id IN (?) ORDER BY sort_order, id',
    [rows.map((r) => r.id)],
  );
  const tiers = new Map<number, PriceTier[]>();
  if (vrows.length) {
    const [trows] = await pool.query<RowDataPacket[]>('SELECT variant_id, min_qty, price FROM price_tiers WHERE variant_id IN (?) ORDER BY min_qty', [vrows.map((v) => v.id)]);
    for (const t of trows) tiers.set(t.variant_id, [...(tiers.get(t.variant_id) ?? []), { minQty: t.min_qty, price: t.price }]);
  }
  const byProduct = new Map<string, Variant[]>();
  for (const v of vrows) {
    byProduct.set(v.product_id, [...(byProduct.get(v.product_id) ?? []), { id: v.id, sku: v.sku, label: v.label, price: v.price, ...(v.mrp ? { mrp: v.mrp } : {}), stock: v.stock, tiers: tiers.get(v.id) ?? [] }]);
  }
  return rows.map((r) => {
    const variants = byProduct.get(r.id) ?? [];
    const trackStock = !!r.track_stock;
    return {
      id: r.id, slug: r.slug, name: r.name, nameBn: r.name_bn, brand: r.brand_name ?? '', brandSlug: r.brand_slug ?? '',
      category: r.category_slug, categoryName: r.category_name, image: r.image, summary: r.summary, description: r.description,
      details: json(r.details, {}), tags: json(r.tags, []), origin: r.origin, minOrder: r.min_order, orderStep: r.order_step || 1,
      maxOrder: r.max_order, trackStock, inStock: !!r.in_stock && variants.length > 0 && (!trackStock || variants.some((v) => v.stock >= Math.max(1, r.min_order))),
      featured: !!r.is_featured, demo: !!r.is_demo, variants,
    };
  });
}

function normalizeQuery(q: ProductQuery) {
  return {
    category: q.category || undefined,
    brand: q.brand || undefined,
    q: q.q?.trim().slice(0, 100) || undefined,
    sort: (q.sort ?? 'popular') as SortKey,
    minPrice: q.minPrice && q.minPrice > 0 ? Math.floor(q.minPrice) : undefined,
    maxPrice: q.maxPrice && q.maxPrice > 0 ? Math.ceil(q.maxPrice) : undefined,
    inStock: !!q.inStock,
    featured: !!q.featured,
    onSale: !!q.onSale,
    page: Math.max(1, Math.floor(q.page ?? 1)),
    limit: Math.min(MAX_LIMIT, Math.max(1, Math.floor(q.limit ?? 24))),
  };
}

const MIN_PRICE_SQL = '(SELECT MIN(v.price) FROM product_variants v WHERE v.product_id = p.id)';
const HAS_STOCK_SQL = '(p.in_stock = 1 AND (p.track_stock = 0 OR EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.stock > 0)))';

async function buildWhere(n: ReturnType<typeof normalizeQuery>) {
  const where: string[] = ['p.is_active = 1'];
  const params: unknown[] = [];
  const activeIds = await activeCategoryIds();
  if (!activeIds.length) return { where: '0 = 1', params };
  if (n.category) {
    const hit = await getCategory(n.category);
    if (!hit) return { where: '0 = 1', params };
    where.push('p.category_id IN (?)'); params.push(hit.ids);
  } else { where.push('p.category_id IN (?)'); params.push(activeIds); }
  where.push('(p.brand_id IS NULL OR b.is_active = 1)');
  if (n.brand) { where.push('b.slug = ?'); params.push(n.brand); }
  if (n.q) {
    const like = `%${n.q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    where.push('(p.name LIKE ? OR p.name_bn LIKE ? OR b.name LIKE ? OR p.summary LIKE ? OR c.name LIKE ? OR CAST(p.tags AS CHAR) LIKE ?)');
    params.push(like, like, like, like, like, like);
  }
  if (n.minPrice) { where.push(`${MIN_PRICE_SQL} >= ?`); params.push(n.minPrice * 100); }
  if (n.maxPrice) { where.push(`${MIN_PRICE_SQL} <= ?`); params.push(n.maxPrice * 100); }
  if (n.inStock) where.push(HAS_STOCK_SQL);
  if (n.featured) where.push('p.is_featured = 1');
  if (n.onSale) where.push('EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.mrp > v.price)');
  return { where: where.join(' AND '), params };
}

async function loadProducts(query: ProductQuery): Promise<Page<Product>> {
  const n = normalizeQuery(query);
  const { where, params } = await buildWhere(n);
  const order: Record<SortKey, string> = {
    popular: `${HAS_STOCK_SQL} DESC, p.is_demo ASC, p.is_featured DESC, p.id ASC`,
    'price-asc': 'min_price ASC, p.id ASC',
    'price-desc': 'min_price DESC, p.id ASC',
    name: 'p.name ASC, p.id ASC',
    newest: 'p.created_at DESC, p.id DESC',
  };
  const pool = db();
  const [[countRow]] = await pool.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM ${PRODUCT_FROM} WHERE ${where}`, params);
  const [rows] = await pool.query<ProductRow[]>(
    `SELECT ${PRODUCT_COLS}, ${MIN_PRICE_SQL} AS min_price FROM ${PRODUCT_FROM} WHERE ${where} ORDER BY ${order[n.sort]} LIMIT ? OFFSET ?`,
    [...params, n.limit, (n.page - 1) * n.limit],
  );
  const total = Number(countRow.total);
  return { items: await attachVariants(rows), page: n.page, limit: n.limit, total, totalPages: Math.ceil(total / n.limit) };
}

export const listProducts = unstable_cache(loadProducts, ['list-products-v2'], cacheOpts);

/** Lowest and highest unit price (taka) in a category or brand, for the price filter. */
export const getPriceRange = unstable_cache(
  async (query: Pick<ProductQuery, 'category' | 'brand'>) => {
    const { where, params } = await buildWhere(normalizeQuery(query));
    const [[r]] = await db().query<RowDataPacket[]>(`SELECT MIN(${MIN_PRICE_SQL}) lo, MAX(${MIN_PRICE_SQL}) hi FROM ${PRODUCT_FROM} WHERE ${where}`, params);
    return { min: Math.floor(Number(r.lo ?? 0) / 100), max: Math.ceil(Number(r.hi ?? 0) / 100) };
  },
  ['price-range-v1'],
  cacheOpts,
);

/** Brands that have products in a category (for the brand filter). */
export const getBrandsInCategory = unstable_cache(
  async (category?: string) => {
    const { where, params } = await buildWhere(normalizeQuery({ category }));
    const [rows] = await db().query<RowDataPacket[]>(
      `SELECT b.slug, b.name, COUNT(*) n FROM ${PRODUCT_FROM} WHERE ${where} AND b.id IS NOT NULL GROUP BY b.id ORDER BY b.name`, params,
    );
    return rows.map((r) => ({ slug: r.slug as string, name: r.name as string, count: Number(r.n) }));
  },
  ['brands-in-category-v1'],
  cacheOpts,
);

export const getProduct = unstable_cache(
  async (slug: string): Promise<Product | null> => {
    const [rows] = await db().query<ProductRow[]>(`SELECT ${PRODUCT_COLS} FROM ${PRODUCT_FROM} WHERE p.slug = ? AND p.is_active = 1 LIMIT 1`, [slug]);
    return (await attachVariants(rows))[0] ?? null;
  },
  ['product-v2'],
  cacheOpts,
);

/** Fresh (uncached) lookup used to price and stock-check orders. */
export async function getVariantsBySku(skus: string[]): Promise<Map<string, { product: Product; variant: Variant }>> {
  const out = new Map<string, { product: Product; variant: Variant }>();
  if (!skus.length) return out;
  const [rows] = await db().query<ProductRow[]>(
    `SELECT DISTINCT ${PRODUCT_COLS} FROM ${PRODUCT_FROM} JOIN product_variants pv ON pv.product_id = p.id WHERE pv.sku IN (?) AND p.is_active = 1`,
    [skus],
  );
  for (const p of await attachVariants(rows)) for (const v of p.variants) if (skus.includes(v.sku)) out.set(v.sku, { product: p, variant: v });
  return out;
}

export const getAllProductSlugs = unstable_cache(
  async () => {
    const [rows] = await db().query<RowDataPacket[]>('SELECT slug, updated_at FROM products WHERE is_active = 1');
    return rows.map((r) => ({ slug: r.slug as string, updatedAt: new Date(r.updated_at).toISOString() }));
  },
  ['product-slugs-v2'],
  cacheOpts,
);
