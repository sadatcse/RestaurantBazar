import Image from 'next/image';
import Link from 'next/link';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/server/db';
import { flattenTree, getBrandsAll, getCategoryTreeAll } from '@/lib/catalog/repository';
import { deleteProductAction, toggleProductAction } from '@/features/admin/catalog';
import { formatTk } from '@/lib/money';
import { unoptimized } from '@/lib/img';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { DataView, Pager, qs } from '@/components/dashboard/DataView';
import { ConfirmForm } from '@/components/admin/ActionForm';
import { ButtonLink } from '@/components/ui/Button';
import { EditIcon, TrashIcon } from '@/components/ui/icons';

export const metadata = { title: 'Products' };
type SP = Promise<Record<string, string | undefined>>;

export default async function AdminProducts({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const pool = getPool()!;
  const page = Math.max(1, Number(sp.page) || 1);
  const limit = 25;
  const where: string[] = ['1=1'];
  const params: unknown[] = [];
  const tree = await getCategoryTreeAll();
  const flat = flattenTree(tree);
  if (sp.q) { const like = `%${sp.q.slice(0, 80).replace(/[\\%_]/g, (m) => `\\${m}`)}%`; where.push('(p.name LIKE ? OR p.name_bn LIKE ? OR p.id LIKE ? OR EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.sku LIKE ?))'); params.push(like, like, like, like); }
  if (sp.category) {
    const ids: number[] = [];
    const node = flat.find((c) => c.slug === sp.category);
    const collect = (c: (typeof flat)[number] | (typeof tree)[number]) => { ids.push(c.id); c.children.forEach(collect); };
    if (node) collect(node);
    where.push('p.category_id IN (?)'); params.push(ids.length ? ids : [0]);
  }
  if (sp.brand) { where.push('b.slug = ?'); params.push(sp.brand); }
  if (sp.status === 'active') where.push('p.is_active = 1');
  if (sp.status === 'inactive') where.push('p.is_active = 0');
  if (sp.stock === 'low') where.push('p.track_stock = 1 AND EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.stock <= p.low_stock_at)');
  if (sp.stock === 'out') where.push('p.track_stock = 1 AND NOT EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.stock > 0)');
  const w = where.join(' AND ');
  const from = 'products p JOIN categories c ON c.id = p.category_id LEFT JOIN brands b ON b.id = p.brand_id';
  const [[[cnt]], [rows], brands] = await Promise.all([
    pool.query<RowDataPacket[]>(`SELECT COUNT(*) n FROM ${from} WHERE ${w}`, params),
    pool.query<RowDataPacket[]>(`SELECT p.id, p.slug, p.name, p.name_bn, p.image, p.is_active, p.track_stock, p.low_stock_at, p.is_featured, c.name cat, b.name brand,
      (SELECT MIN(price) FROM product_variants v WHERE v.product_id = p.id) price, (SELECT COALESCE(SUM(stock),0) FROM product_variants v WHERE v.product_id = p.id) stock,
      (SELECT COUNT(*) FROM product_variants v WHERE v.product_id = p.id) variants
      FROM ${from} WHERE ${w} ORDER BY p.updated_at DESC, p.id LIMIT ? OFFSET ?`, [...params, limit, (page - 1) * limit]),
    getBrandsAll(),
  ]);
  const total = Number(cnt.n);
  const sel = 'h-10 rounded-xl border border-line/15 bg-surface px-2 text-sm text-ink';
  return (
    <>
      <PageTitle title="Products" subtitle={`${total} products`} actions={<ButtonLink href="/admin/products/new" variant="brand">+ Add product</ButtonLink>} />
      {sp.saved && <p role="status" className="mb-4 rounded-xl bg-leaf-50 p-3 text-sm text-leaf-600 dark:bg-leaf-500/15">Saved “{sp.saved}”.</p>}
      {sp.deleted && <p role="status" className="mb-4 rounded-xl bg-leaf-50 p-3 text-sm text-leaf-600 dark:bg-leaf-500/15">Product deleted.</p>}
      <form method="get" className="card mb-5 flex flex-wrap items-end gap-2 p-4">
        <input name="q" defaultValue={sp.q} placeholder="Search name, Bangla name or SKU" className={`${sel} min-w-56 flex-1 px-3`} aria-label="Search products" />
        <select name="category" defaultValue={sp.category ?? ''} className={sel} aria-label="Category"><option value="">All categories</option>{flat.map((c) => <option key={c.id} value={c.slug}>{'— '.repeat(c.depth)}{c.name}</option>)}</select>
        <select name="brand" defaultValue={sp.brand ?? ''} className={sel} aria-label="Brand"><option value="">All brands</option>{brands.map((b) => <option key={b.id} value={b.slug}>{b.name}</option>)}</select>
        <select name="status" defaultValue={sp.status ?? ''} className={sel} aria-label="Status"><option value="">Active + inactive</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
        <select name="stock" defaultValue={sp.stock ?? ''} className={sel} aria-label="Stock"><option value="">Any stock</option><option value="low">Low stock</option><option value="out">Out of stock</option></select>
        <button type="submit" className="h-10 rounded-xl bg-chili-500 px-4 text-sm font-bold text-white">Filter</button>
      </form>
      <DataView rows={rows} rowKey={(r) => r.id} rowHref={(r) => `/admin/products/${r.id}`} caption="Products"
        columns={[
          { header: 'Product', primary: true, cell: (r) => (
            <span className="flex items-center gap-3">
              <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-surface-2"><Image src={r.image} alt="" fill sizes="44px" className="object-cover" unoptimized={unoptimized(r.image)} /></span>
              <span className="min-w-0"><span className="block truncate">{r.name}</span><span className="block truncate font-bn text-xs font-normal text-muted">{r.name_bn}</span></span>
            </span>) },
          { header: 'Category', cell: (r) => r.cat },
          { header: 'Brand', cell: (r) => r.brand ?? '—' },
          { header: 'Price from', cell: (r) => (r.price ? formatTk(r.price) : '—'), align: 'right' },
          { header: 'Stock', cell: (r) => (r.track_stock ? <b className={Number(r.stock) <= 0 ? 'text-chili-600' : Number(r.stock) <= r.low_stock_at ? 'text-tangerine-600' : 'text-ink'}>{r.stock}</b> : <span className="text-muted">not tracked</span>), align: 'right' },
          { header: 'Status', cell: (r) => (
            <form action={toggleProductAction} className="relative z-10">
              <input type="hidden" name="id" value={r.id} />
              <button type="submit" className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${r.is_active ? 'bg-leaf-50 text-leaf-600 dark:bg-leaf-500/15' : 'bg-surface-2 text-muted'}`} aria-label={`${r.is_active ? 'Deactivate' : 'Activate'} ${r.name}`}>{r.is_active ? 'Active' : 'Inactive'}</button>
            </form>) },
          { header: 'Actions', cell: (r) => (
            <span className="relative z-10 flex gap-1">
              <Link href={`/admin/products/${r.id}`} className="rounded-lg p-1.5 hover:bg-surface-2" aria-label={`Edit ${r.name}`}><EditIcon width={16} height={16} /></Link>
              <Link href={`/product/${r.slug}`} className="rounded-lg px-1.5 py-1 text-xs hover:bg-surface-2" target="_blank">View</Link>
              <ConfirmForm action={deleteProductAction} confirm={`Delete “${r.name}”? This cannot be undone. Past orders keep their copy of the item.`}>
                <input type="hidden" name="id" value={r.id} />
                <button type="submit" className="rounded-lg p-1.5 text-chili-600 hover:bg-chili-50 dark:hover:bg-chili-500/10" aria-label={`Delete ${r.name}`}><TrashIcon width={16} height={16} /></button>
              </ConfirmForm>
            </span>) },
        ]} />
      <Pager page={page} totalPages={Math.ceil(total / limit)} href={(p) => `/admin/products${qs({ ...sp, page: p })}`} />
    </>
  );
}
