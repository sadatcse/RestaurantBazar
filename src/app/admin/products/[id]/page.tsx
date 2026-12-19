import { notFound } from 'next/navigation';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import { flattenTree, getBrandsAll, getCategoryTreeAll } from '@/lib/catalog/repository';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { ProductForm } from '@/components/admin/ProductForm';
import { ButtonLink } from '@/components/ui/Button';

export const metadata = { title: 'Edit product' };
const json = <T,>(v: unknown, d: T): T => (typeof v === 'string' ? (JSON.parse(v) as T) : ((v as T) ?? d));

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pool = getPool()!;
  const [[p]] = await pool.query<RowDataPacket[]>('SELECT * FROM products WHERE id = ?', [id]);
  if (!p) notFound();
  const [variants] = await pool.query<RowDataPacket[]>('SELECT * FROM product_variants WHERE product_id = ? ORDER BY sort_order, id', [id]);
  const [tiers] = variants.length ? await pool.query<RowDataPacket[]>('SELECT * FROM price_tiers WHERE variant_id IN (?) ORDER BY min_qty', [variants.map((v) => v.id)]) : [[] as RowDataPacket[]];
  const [tree, brands] = await Promise.all([getCategoryTreeAll(), getBrandsAll()]);
  return (
    <>
      <PageTitle title={`Edit: ${p.name}`} actions={<ButtonLink href={`/product/${p.slug}`} variant="ghost" target="_blank">View in shop</ButtonLink>} />
      <ProductForm
        categories={flattenTree(tree).map((c) => ({ id: c.id, name: c.name, depth: c.depth }))}
        brands={brands.map((b) => ({ id: b.id, name: b.name }))}
        product={{
          id: p.id, slug: p.slug, name: p.name, nameBn: p.name_bn, categoryId: p.category_id, brandId: p.brand_id, image: p.image, summary: p.summary, description: p.description,
          details: json(p.details, {}), tags: json(p.tags, []), origin: p.origin, minOrder: p.min_order, orderStep: p.order_step, maxOrder: p.max_order, trackStock: !!p.track_stock,
          lowStockAt: p.low_stock_at, inStock: !!p.in_stock, isFeatured: !!p.is_featured, isActive: !!p.is_active,
          variants: variants.map((v) => ({ id: v.id, sku: v.sku, label: v.label, price: v.price, mrp: v.mrp, cost: v.cost_price, stock: v.stock, tiers: tiers.filter((t) => t.variant_id === v.id).map((t) => ({ minQty: t.min_qty, price: t.price })) })),
        }} />
    </>
  );
}
