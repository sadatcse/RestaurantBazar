'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { assertAdmin } from '@/lib/server/auth';
import { getPool } from '@/lib/server/db';
import { moveStock } from '@/lib/server/inventory';
import { saveImage, UploadError } from '@/lib/server/uploads';
import { slugify } from '@/lib/slug';
import { bool, catalogChanged, int, str, tkToPoisha, type ActionState } from './common';

const TONES = ['yellow', 'red', 'brown', 'orange', 'green', 'cream'];

async function uniqueSlug(conn: PoolConnection | ReturnType<typeof getPool>, table: 'products' | 'categories' | 'brands', base: string, exceptId?: string | number) {
  let slug = base || 'item';
  for (let i = 2; i < 100; i++) {
    const [r] = await conn!.query<RowDataPacket[]>(`SELECT id FROM ${table} WHERE slug = ? ${exceptId !== undefined ? 'AND id <> ?' : ''} LIMIT 1`, exceptId !== undefined ? [slug, exceptId] : [slug]);
    if (!r.length) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Date.now()}`;
}

// ───────────── Categories ─────────────

export async function saveCategoryAction(_: ActionState, f: FormData): Promise<ActionState> {
  await assertAdmin();
  const pool = getPool()!;
  const id = int(f, 'id') || undefined;
  const name = str(f, 'name', 120);
  if (name.length < 2) return { errors: { name: 'Enter a name' } };
  const parentId = int(f, 'parentId') || null;
  if (id && parentId) {
    // Prevent loops: the new parent may not be this category or one of its descendants.
    const [all] = await pool.query<RowDataPacket[]>('SELECT id, parent_id FROM categories');
    let cur: number | null = parentId;
    while (cur) { if (cur === id) return { errors: { parentId: 'A category cannot be inside itself' } }; cur = all.find((c) => c.id === cur)?.parent_id ?? null; }
  }
  let image: string | null = null;
  try { image = await saveImage(f.get('image'), 'categories'); } catch (e) { if (e instanceof UploadError) return { errors: { image: e.message } }; throw e; }
  const tone = TONES.includes(str(f, 'tone')) ? str(f, 'tone') : 'cream';
  const slug = await uniqueSlug(pool, 'categories', slugify(str(f, 'slug') || name), id);
  const values = [parentId, slug, name, str(f, 'nameBn', 160), str(f, 'blurb', 255), tone, int(f, 'sortOrder'), bool(f, 'isActive') ? 1 : 0];
  if (id) {
    await pool.query('UPDATE categories SET parent_id=?, slug=?, name=?, name_bn=?, blurb=?, tone=?, sort_order=?, is_active=? WHERE id = ?', [...values, id]);
    if (image) await pool.query('UPDATE categories SET image = ? WHERE id = ?', [image, id]);
    if (bool(f, 'removeImage') && !image) await pool.query("UPDATE categories SET image = '' WHERE id = ?", [id]);
  } else {
    await pool.query('INSERT INTO categories (parent_id, slug, name, name_bn, blurb, tone, sort_order, is_active, image) VALUES (?,?,?,?,?,?,?,?,?)', [...values, image ?? '']);
  }
  catalogChanged();
  revalidatePath('/admin/categories');
  redirect('/admin/categories?saved=1');
}

export async function deleteCategoryAction(f: FormData) {
  await assertAdmin();
  const pool = getPool()!;
  const id = int(f, 'id');
  const [[c]] = await pool.query<RowDataPacket[]>('SELECT (SELECT COUNT(*) FROM categories WHERE parent_id = ?) kids, (SELECT COUNT(*) FROM products WHERE category_id = ?) prods', [id, id]);
  if (Number(c.kids) || Number(c.prods)) redirect(`/admin/categories?error=${encodeURIComponent('Move its sub-categories and products first')}`);
  await pool.query('DELETE FROM categories WHERE id = ?', [id]);
  catalogChanged();
  redirect('/admin/categories?deleted=1');
}

// ───────────── Brands ─────────────

export async function saveBrandAction(_: ActionState, f: FormData): Promise<ActionState> {
  await assertAdmin();
  const pool = getPool()!;
  const id = int(f, 'id') || undefined;
  const name = str(f, 'name', 120);
  if (name.length < 1) return { errors: { name: 'Enter a name' } };
  let logo: string | null = null;
  try { logo = await saveImage(f.get('logo'), 'brands'); } catch (e) { if (e instanceof UploadError) return { errors: { logo: e.message } }; throw e; }
  const slug = await uniqueSlug(pool, 'brands', slugify(str(f, 'slug') || name), id);
  const values = [slug, name, str(f, 'description', 500), bool(f, 'isFeatured') ? 1 : 0, bool(f, 'isActive') ? 1 : 0, int(f, 'sortOrder')];
  if (id) {
    await pool.query('UPDATE brands SET slug=?, name=?, description=?, is_featured=?, is_active=?, sort_order=? WHERE id = ?', [...values, id]);
    if (logo) await pool.query('UPDATE brands SET logo = ? WHERE id = ?', [logo, id]);
  } else {
    await pool.query('INSERT INTO brands (slug, name, description, is_featured, is_active, sort_order, logo) VALUES (?,?,?,?,?,?,?)', [...values, logo ?? '']);
  }
  catalogChanged();
  redirect('/admin/brands?saved=1');
}

export async function deleteBrandAction(f: FormData) {
  await assertAdmin();
  const pool = getPool()!;
  const id = int(f, 'id');
  await pool.query('UPDATE products SET brand_id = NULL WHERE brand_id = ?', [id]);
  await pool.query('DELETE FROM brands WHERE id = ?', [id]);
  catalogChanged();
  redirect('/admin/brands?deleted=1');
}

// ───────────── Products ─────────────

const productSchema = z.object({
  name: z.string().trim().min(2, 'Enter a product name').max(200),
  nameBn: z.string().trim().max(255),
  categoryId: z.coerce.number().int().positive('Choose a category'),
  brandId: z.coerce.number().int().nonnegative(),
  summary: z.string().trim().max(255),
  description: z.string().trim().min(10, 'Write a short description').max(5000),
  origin: z.string().trim().max(120),
  minOrder: z.coerce.number().int().min(1).max(10000),
  orderStep: z.coerce.number().int().min(1).max(10000),
  maxOrder: z.coerce.number().int().min(0).max(100000),
  lowStockAt: z.coerce.number().int().min(0).max(100000),
});

interface VariantIn { id: number | null; sku: string; label: string; price: number; mrp: number | null; cost: number | null; stock: number; tiers: { minQty: number; price: number }[] }

function parseVariants(f: FormData): { variants: VariantIn[]; error?: string } {
  const labels = f.getAll('v_label').map(String);
  const out: VariantIn[] = [];
  for (let i = 0; i < labels.length; i++) {
    const label = labels[i].trim();
    if (!label) continue;
    const price = tkToPoisha(f.getAll('v_price')[i]);
    if (!price || Number.isNaN(price)) return { variants: [], error: `Enter a price for “${label}”` };
    const mrp = tkToPoisha(f.getAll('v_mrp')[i]);
    const cost = tkToPoisha(f.getAll('v_cost')[i]);
    const tiersRaw = String(f.getAll('v_tiers')[i] ?? '').trim();
    const tiers: VariantIn['tiers'] = [];
    for (const part of tiersRaw.split(',').map((s) => s.trim()).filter(Boolean)) {
      const m = part.match(/^(\d+)\s*[:=+]\s*(\d+(?:\.\d+)?)$/);
      if (!m) return { variants: [], error: `Bulk price “${part}” should look like 10:950` };
      tiers.push({ minQty: Number(m[1]), price: Math.round(Number(m[2]) * 100) });
    }
    out.push({
      id: Number(f.getAll('v_id')[i]) || null,
      sku: String(f.getAll('v_sku')[i] ?? '').trim().toUpperCase().slice(0, 40) || `RB-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      label: label.slice(0, 120), price, mrp: mrp && !Number.isNaN(mrp) && mrp > price ? mrp : null, cost: cost && !Number.isNaN(cost) ? cost : null,
      stock: Math.max(0, Math.floor(Number(f.getAll('v_stock')[i]) || 0)), tiers,
    });
  }
  if (!out.length) return { variants: [], error: 'Add at least one pack size with a price' };
  if (new Set(out.map((v) => v.sku)).size !== out.length) return { variants: [], error: 'Each pack size needs a different SKU' };
  return { variants: out };
}

export async function saveProductAction(_: ActionState, f: FormData): Promise<ActionState> {
  const admin = await assertAdmin();
  const pool = getPool()!;
  const id = str(f, 'id', 32) || null;
  const parsed = productSchema.safeParse(Object.fromEntries(f));
  if (!parsed.success) { const errors: Record<string, string> = {}; for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message; return { errors }; }
  const d = parsed.data;
  const { variants, error } = parseVariants(f);
  if (error) return { errors: { variants: error } };
  let image: string | null = null;
  try { image = await saveImage(f.get('image'), 'products'); } catch (e) { if (e instanceof UploadError) return { errors: { image: e.message } }; throw e; }
  if (!id && !image) return { errors: { image: 'Upload a product photo' } };
  const details: Record<string, string> = {};
  for (const line of str(f, 'details', 4000).split('\n')) { const [k, ...rest] = line.split(':'); if (k?.trim() && rest.join(':').trim()) details[k.trim().slice(0, 60)] = rest.join(':').trim().slice(0, 300); }
  const tags = str(f, 'tags', 500).split(',').map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 20);

  const conn = await pool.getConnection();
  let productId = id;
  try {
    await conn.beginTransaction();
    const slug = await uniqueSlug(conn, 'products', slugify(str(f, 'slug') || d.name), id ?? undefined);
    const cols = [slug, d.name, d.nameBn, d.brandId || null, d.categoryId, d.summary, d.description, JSON.stringify(details), JSON.stringify(tags), d.origin,
      d.minOrder, d.orderStep, d.maxOrder || null, bool(f, 'trackStock') ? 1 : 0, d.lowStockAt, bool(f, 'inStock') ? 1 : 0, bool(f, 'isFeatured') ? 1 : 0, bool(f, 'isActive') ? 1 : 0];
    if (id) {
      await conn.query(`UPDATE products SET slug=?, name=?, name_bn=?, brand_id=?, category_id=?, summary=?, description=?, details=?, tags=?, origin=?,
        min_order=?, order_step=?, max_order=?, track_stock=?, low_stock_at=?, in_stock=?, is_featured=?, is_active=? WHERE id = ?`, [...cols, id]);
      if (image) await conn.query('UPDATE products SET image = ? WHERE id = ?', [image, id]);
    } else {
      productId = `prd${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
      await conn.query(`INSERT INTO products (slug, name, name_bn, brand_id, category_id, summary, description, details, tags, origin, min_order, order_step, max_order,
        track_stock, low_stock_at, in_stock, is_featured, is_active, id, image) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [...cols, productId, image]);
    }
    // Variants: update existing, add new, remove missing (stock of existing ones changes only through inventory).
    const [existing] = await conn.query<RowDataPacket[]>('SELECT id, sku FROM product_variants WHERE product_id = ?', [productId]);
    const keep = new Set<number>();
    for (const [i, v] of variants.entries()) {
      const row = existing.find((e) => e.id === v.id) ?? existing.find((e) => e.sku === v.sku);
      let vid: number;
      if (row) {
        await conn.query('UPDATE product_variants SET sku=?, label=?, price=?, mrp=?, cost_price=?, sort_order=? WHERE id = ?', [v.sku, v.label, v.price, v.mrp, v.cost, i, row.id]);
        vid = row.id;
      } else {
        const [res] = await conn.query<ResultSetHeader>('INSERT INTO product_variants (product_id, sku, label, price, mrp, cost_price, stock, sort_order) VALUES (?,?,?,?,?,?,0,?)', [productId, v.sku, v.label, v.price, v.mrp, v.cost, i]);
        vid = res.insertId;
        if (v.stock) await moveStock(conn, vid, v.stock, 'adjustment', { note: 'Opening stock', userId: admin.id });
      }
      keep.add(vid);
      await conn.query('DELETE FROM price_tiers WHERE variant_id = ?', [vid]);
      for (const t of v.tiers) await conn.query('INSERT INTO price_tiers (variant_id, min_qty, price) VALUES (?,?,?)', [vid, t.minQty, t.price]);
    }
    for (const e of existing) if (!keep.has(e.id)) await conn.query('DELETE FROM product_variants WHERE id = ?', [e.id]);
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    if ((e as { code?: string }).code === 'ER_DUP_ENTRY') return { errors: { variants: 'One of these SKUs is already used by another product' } };
    throw e;
  } finally {
    conn.release();
  }
  catalogChanged();
  redirect(`/admin/products?saved=${encodeURIComponent(d.name)}`);
}

export async function toggleProductAction(f: FormData) {
  await assertAdmin();
  await getPool()!.query('UPDATE products SET is_active = 1 - is_active WHERE id = ?', [str(f, 'id', 32)]);
  catalogChanged();
  revalidatePath('/admin/products');
}

export async function deleteProductAction(f: FormData) {
  await assertAdmin();
  await getPool()!.query('DELETE FROM products WHERE id = ?', [str(f, 'id', 32)]);
  catalogChanged();
  redirect('/admin/products?deleted=1');
}

// ───────────── Inventory ─────────────

export async function adjustStockAction(_: ActionState, f: FormData): Promise<ActionState> {
  const admin = await assertAdmin();
  const pool = getPool()!;
  const variantId = int(f, 'variantId');
  const mode = str(f, 'mode', 10);
  const qty = Math.floor(Number(f.get('qty')));
  if (!Number.isFinite(qty) || qty < 0) return { message: 'Enter a quantity' };
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[v]] = await conn.query<RowDataPacket[]>('SELECT stock FROM product_variants WHERE id = ? FOR UPDATE', [variantId]);
    if (!v) throw new Error('Variant not found');
    const change = mode === 'set' ? qty - v.stock : mode === 'remove' ? -qty : qty;
    await moveStock(conn, variantId, change, 'adjustment', { userId: admin.id, note: str(f, 'note', 200) || `Manual ${mode}`, allowNegative: true });
    await conn.commit();
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  catalogChanged();
  revalidatePath('/admin/inventory');
  return { ok: true, message: 'Stock updated.' };
}
