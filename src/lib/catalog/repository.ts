import 'server-only';
import { cache } from 'react';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import { categories as seedCategories, products as seedProducts } from './seed';
import type { Category, Page, Product, ProductQuery, SortKey, Variant } from './types';

/**
 * Single entry point for catalog reads. Uses MySQL when DB_* env vars are set,
 * otherwise the built-in demo catalog in ./seed.ts. Pages and API routes only call this file.
 */

const MAX_LIMIT = 60;

const minPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price));

function normalizeQuery(q: ProductQuery) {
  return {
    category: q.category || undefined,
    q: q.q?.trim().slice(0, 100) || undefined,
    sort: (q.sort ?? 'popular') as SortKey,
    page: Math.max(1, Math.floor(q.page ?? 1)),
    limit: Math.min(MAX_LIMIT, Math.max(1, Math.floor(q.limit ?? 24))),
  };
}

// ───────────────────────────── demo (in-memory) source ─────────────────────────────

function seedList(query: ProductQuery): Page<Product> {
  const { category, q, sort, page, limit } = normalizeQuery(query);
  let items = seedProducts.filter((p) => !category || p.category === category);
  if (q) {
    const needle = q.toLowerCase();
    items = items.filter((p) =>
      [p.name, p.nameBn, p.brand, p.summary, ...p.tags].some((s) => s.toLowerCase().includes(needle)),
    );
  }
  const byPopular = (a: Product, b: Product) => Number(!!b.featured) - Number(!!a.featured) || a.id.localeCompare(b.id);
  const sorters: Record<SortKey, (a: Product, b: Product) => number> = {
    popular: (a, b) => Number(!!a.demo) - Number(!!b.demo) || byPopular(a, b),
    'price-asc': (a, b) => minPrice(a) - minPrice(b) || a.id.localeCompare(b.id),
    'price-desc': (a, b) => minPrice(b) - minPrice(a) || a.id.localeCompare(b.id),
    name: (a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id),
  };
  items = [...items].sort(sorters[sort]);
  const total = items.length;
  return { items: items.slice((page - 1) * limit, page * limit), page, limit, total, totalPages: Math.ceil(total / limit) };
}

// ───────────────────────────── MySQL source ─────────────────────────────

interface ProductRow extends RowDataPacket {
  id: string; slug: string; name: string; name_bn: string; brand: string; category_slug: string; image: string;
  summary: string; description: string; details: unknown; tags: unknown; origin: string; min_order: number;
  in_stock: number; is_featured: number; is_demo: number;
}
interface VariantRow extends RowDataPacket { product_id: string; sku: string; label: string; price: number; mrp: number | null }

const json = <T,>(v: unknown, fallback: T): T => (typeof v === 'string' ? (JSON.parse(v) as T) : ((v as T) ?? fallback));

async function attachVariants(rows: ProductRow[]): Promise<Product[]> {
  const pool = getPool()!;
  if (!rows.length) return [];
  const [vrows] = await pool.query<VariantRow[]>(
    'SELECT product_id, sku, label, price, mrp FROM product_variants WHERE product_id IN (?) ORDER BY sort_order, id',
    [rows.map((r) => r.id)],
  );
  const byProduct = new Map<string, Variant[]>();
  for (const v of vrows) {
    const list = byProduct.get(v.product_id) ?? [];
    list.push({ sku: v.sku, label: v.label, price: v.price, ...(v.mrp ? { mrp: v.mrp } : {}) });
    byProduct.set(v.product_id, list);
  }
  return rows.map((r) => ({
    id: r.id, slug: r.slug, name: r.name, nameBn: r.name_bn, brand: r.brand, category: r.category_slug, image: r.image,
    summary: r.summary, description: r.description, details: json(r.details, {}), tags: json(r.tags, []), origin: r.origin,
    minOrder: r.min_order, inStock: !!r.in_stock, featured: !!r.is_featured, demo: !!r.is_demo,
    variants: byProduct.get(r.id) ?? [],
  }));
}

const PRODUCT_COLS = `p.id, p.slug, p.name, p.name_bn, p.brand, c.slug AS category_slug, p.image, p.summary, p.description,
  p.details, p.tags, p.origin, p.min_order, p.in_stock, p.is_featured, p.is_demo`;

async function dbList(query: ProductQuery): Promise<Page<Product>> {
  const pool = getPool()!;
  const { category, q, sort, page, limit } = normalizeQuery(query);
  const where: string[] = ['p.is_active = 1'];
  const params: unknown[] = [];
  if (category) { where.push('c.slug = ?'); params.push(category); }
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    where.push('(p.name LIKE ? OR p.name_bn LIKE ? OR p.brand LIKE ? OR p.summary LIKE ?)');
    params.push(like, like, like, like);
  }
  const order: Record<SortKey, string> = {
    popular: 'p.is_demo ASC, p.is_featured DESC, p.id ASC',
    'price-asc': 'min_price ASC, p.id ASC',
    'price-desc': 'min_price DESC, p.id ASC',
    name: 'p.name ASC, p.id ASC',
  };
  const whereSql = where.join(' AND ');
  const [[countRow]] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS total FROM products p JOIN categories c ON c.id = p.category_id WHERE ${whereSql}`, params,
  );
  const [rows] = await pool.query<ProductRow[]>(
    `SELECT ${PRODUCT_COLS}, (SELECT MIN(v.price) FROM product_variants v WHERE v.product_id = p.id) AS min_price
     FROM products p JOIN categories c ON c.id = p.category_id
     WHERE ${whereSql} ORDER BY ${order[sort]} LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit],
  );
  const total = Number(countRow.total);
  return { items: await attachVariants(rows), page, limit, total, totalPages: Math.ceil(total / limit) };
}

// ───────────────────────────── public API ─────────────────────────────

export const getCategories = cache(async (): Promise<Category[]> => {
  const pool = getPool();
  if (!pool) return [...seedCategories].sort((a, b) => a.sortOrder - b.sortOrder);
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT slug, name, name_bn, blurb, tone, sort_order FROM categories ORDER BY sort_order, id',
  );
  return rows.map((r) => ({ slug: r.slug, name: r.name, nameBn: r.name_bn, blurb: r.blurb, tone: r.tone, sortOrder: r.sort_order }));
});

export const getCategory = cache(async (slug: string) => (await getCategories()).find((c) => c.slug === slug) ?? null);

export async function listProducts(query: ProductQuery = {}): Promise<Page<Product>> {
  return getPool() ? dbList(query) : seedList(query);
}

export const getProduct = cache(async (slug: string): Promise<Product | null> => {
  const pool = getPool();
  if (!pool) return seedProducts.find((p) => p.slug === slug) ?? null;
  const [rows] = await pool.query<ProductRow[]>(
    `SELECT ${PRODUCT_COLS} FROM products p JOIN categories c ON c.id = p.category_id WHERE p.slug = ? AND p.is_active = 1 LIMIT 1`,
    [slug],
  );
  return (await attachVariants(rows))[0] ?? null;
});

/** Looks up variants by SKU for pricing orders on the server (never trust client prices). */
export async function getVariantsBySku(skus: string[]): Promise<Map<string, { product: Product; variant: Variant }>> {
  const out = new Map<string, { product: Product; variant: Variant }>();
  const pool = getPool();
  if (!pool) {
    for (const p of seedProducts) for (const v of p.variants) if (skus.includes(v.sku)) out.set(v.sku, { product: p, variant: v });
    return out;
  }
  if (!skus.length) return out;
  const [rows] = await pool.query<ProductRow[]>(
    `SELECT DISTINCT ${PRODUCT_COLS} FROM products p JOIN categories c ON c.id = p.category_id
     JOIN product_variants v ON v.product_id = p.id WHERE v.sku IN (?) AND p.is_active = 1`,
    [skus],
  );
  for (const p of await attachVariants(rows)) for (const v of p.variants) if (skus.includes(v.sku)) out.set(v.sku, { product: p, variant: v });
  return out;
}

/** All slugs, for static generation. */
export async function getAllProductSlugs(): Promise<string[]> {
  const pool = getPool();
  if (!pool) return seedProducts.map((p) => p.slug);
  const [rows] = await pool.query<RowDataPacket[]>('SELECT slug FROM products WHERE is_active = 1');
  return rows.map((r) => r.slug);
}
