'use client';
import Image from 'next/image';
import { useActionState, useState } from 'react';
import { saveProductAction } from '@/features/admin/catalog';
import { Button } from '@/components/ui/Button';
import { Field, FormMessage, inputClass } from '@/components/ui/Field';
import { unoptimized } from '@/lib/img';

export interface ProductFormData {
  id?: string; slug?: string; name?: string; nameBn?: string; categoryId?: number; brandId?: number | null; image?: string; summary?: string; description?: string;
  details?: Record<string, string>; tags?: string[]; origin?: string; minOrder?: number; orderStep?: number; maxOrder?: number | null; trackStock?: boolean;
  lowStockAt?: number; inStock?: boolean; isFeatured?: boolean; isActive?: boolean;
  variants?: { id?: number; sku: string; label: string; price: number; mrp?: number | null; cost?: number | null; stock: number; tiers: { minQty: number; price: number }[] }[];
}

const tk = (p?: number | null) => (p ? String(p / 100) : '');

export function ProductForm({ product, categories, brands }: { product?: ProductFormData; categories: { id: number; name: string; depth: number }[]; brands: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState(saveProductAction, undefined);
  const [rows, setRows] = useState(product?.variants?.length ? product.variants.map((v, k) => ({ ...v, key: k })) : [{ key: 0, sku: '', label: '', price: 0, stock: 0, tiers: [] }]);
  const [preview, setPreview] = useState<string | null>(null);
  const e = state?.errors ?? {};
  const isNew = !product?.id;
  const small = 'h-10 w-full rounded-lg border border-line/15 bg-surface px-2 text-sm text-ink';

  return (
    <form action={action} className="grid gap-6 2xl:grid-cols-[1fr_380px]" noValidate>
      {product?.id && <input type="hidden" name="id" value={product.id} />}
      <div className="space-y-6">
        <section className="card space-y-4 p-5">
          <h2 className="font-extrabold">Basic information</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Field name="name" label="Product name (English)" error={e.name}><input id="name" name="name" defaultValue={product?.name} className={inputClass} required /></Field>
            <Field name="nameBn" label="Product name (Bangla)"><input id="nameBn" name="nameBn" defaultValue={product?.nameBn} className={`${inputClass} font-bn`} lang="bn" /></Field>
            <Field name="categoryId" label="Category" error={e.categoryId}>
              <select id="categoryId" name="categoryId" defaultValue={product?.categoryId ?? ''} className={inputClass}><option value="" disabled>Choose category</option>{categories.map((c) => <option key={c.id} value={c.id}>{'— '.repeat(c.depth)}{c.name}</option>)}</select>
            </Field>
            <Field name="brandId" label="Brand"><select id="brandId" name="brandId" defaultValue={product?.brandId ?? 0} className={inputClass}><option value={0}>No brand</option>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></Field>
            <Field name="slug" label="URL slug" hint="Leave empty to create from the name"><input id="slug" name="slug" defaultValue={product?.slug} className={inputClass} /></Field>
            <Field name="origin" label="Origin"><input id="origin" name="origin" defaultValue={product?.origin} className={inputClass} placeholder="e.g. Thailand" /></Field>
          </div>
          <Field name="summary" label="Short summary (shown on cards, used for SEO)"><input id="summary" name="summary" defaultValue={product?.summary} maxLength={255} className={inputClass} /></Field>
          <Field name="description" label="Description" error={e.description}><textarea id="description" name="description" defaultValue={product?.description} rows={5} className={`${inputClass} h-auto py-2`} /></Field>
          <div className="grid gap-4 md:grid-cols-2">
            <Field name="details" label="Details (one per line, Key: Value)"><textarea id="details" name="details" rows={5} className={`${inputClass} h-auto py-2 font-mono text-xs`} defaultValue={Object.entries(product?.details ?? {}).map(([k, v]) => `${k}: ${v}`).join('\n')} placeholder={'Storage: Keep refrigerated\nBest for: Pizza'} /></Field>
            <Field name="tags" label="Search tags (comma separated)"><textarea id="tags" name="tags" rows={5} className={`${inputClass} h-auto py-2`} defaultValue={product?.tags?.join(', ')} placeholder="cheese, pizza, mozzarella" /></Field>
          </div>
        </section>

        <section className="card space-y-3 p-5" aria-labelledby="var-h">
          <div className="flex items-center justify-between"><h2 id="var-h" className="font-extrabold">Pack sizes, prices & stock</h2>
            <Button variant="ghost" size="sm" onClick={() => setRows((r) => [...r, { key: Date.now(), sku: '', label: '', price: 0, stock: 0, tiers: [] }])}>+ Add pack size</Button></div>
          <p className="text-xs text-muted">Prices in taka. Bulk prices: comma separated “quantity:price”, e.g. <code>10:950, 50:920</code>. {isNew ? 'Opening stock is added once; later use Inventory or a vendor bill.' : 'Change stock from Inventory or with a vendor bill.'}</p>
          {e.variants && <p role="alert" className="text-sm font-medium text-chili-600">{e.variants}</p>}
          <div className="space-y-3">
            {rows.map((v, i) => (
              <fieldset key={v.key} className="grid gap-2 rounded-xl border border-line/10 p-3 sm:grid-cols-2 lg:grid-cols-7">
                <legend className="sr-only">Pack size {i + 1}</legend>
                <input type="hidden" name="v_id" value={v.id ?? ''} />
                <label className="text-xs font-semibold text-muted lg:col-span-2">Label<input name="v_label" defaultValue={v.label} placeholder="e.g. 1 kg pack" className={`${small} mt-1`} /></label>
                <label className="text-xs font-semibold text-muted">SKU<input name="v_sku" defaultValue={v.sku} placeholder="auto" className={`${small} mt-1 uppercase`} /></label>
                <label className="text-xs font-semibold text-muted">Price ৳<input name="v_price" type="number" step="0.01" min={0} defaultValue={tk(v.price)} className={`${small} mt-1`} /></label>
                <label className="text-xs font-semibold text-muted">MRP ৳<input name="v_mrp" type="number" step="0.01" min={0} defaultValue={tk(v.mrp)} placeholder="optional" className={`${small} mt-1`} /></label>
                <label className="text-xs font-semibold text-muted">Cost ৳<input name="v_cost" type="number" step="0.01" min={0} defaultValue={tk(v.cost)} placeholder="optional" className={`${small} mt-1`} /></label>
                <label className="text-xs font-semibold text-muted">{isNew || !v.id ? 'Opening stock' : 'Stock'}<input name="v_stock" type="number" min={0} defaultValue={v.stock} readOnly={!!v.id} className={`${small} mt-1 ${v.id ? 'bg-surface-2' : ''}`} /></label>
                <label className="text-xs font-semibold text-muted sm:col-span-2 lg:col-span-6">Bulk prices<input name="v_tiers" defaultValue={v.tiers.map((t) => `${t.minQty}:${t.price / 100}`).join(', ')} placeholder="10:950, 50:920" className={`${small} mt-1`} /></label>
                <div className="flex items-end"><Button variant="ghost" size="sm" className="w-full text-chili-600" disabled={rows.length === 1} onClick={() => setRows((r) => r.filter((x) => x.key !== v.key))}>Remove</Button></div>
              </fieldset>
            ))}
          </div>
        </section>
      </div>

      <aside className="space-y-6">
        <section className="card space-y-3 p-5">
          <h2 className="font-extrabold">Photo</h2>
          <div className="relative aspect-square overflow-hidden rounded-xl bg-surface-2">
            {(preview || product?.image) && <Image src={preview || product!.image!} alt="" fill sizes="340px" className="object-cover" unoptimized={!!preview || unoptimized(product!.image!)} />}
          </div>
          <Field name="image" label={isNew ? 'Upload photo (JPG/PNG/WebP, max 3 MB)' : 'Replace photo'} error={e.image}>
            <input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary-500 file:px-3 file:py-2 file:font-semibold file:text-cocoa-700"
              onChange={(ev) => { const f = ev.target.files?.[0]; setPreview(f ? URL.createObjectURL(f) : null); }} />
          </Field>
        </section>
        <section className="card space-y-3 p-5">
          <h2 className="font-extrabold">Ordering rules (bulk)</h2>
          <div className="grid grid-cols-3 gap-2">
            <label className="text-xs font-semibold text-muted">Minimum<input name="minOrder" type="number" min={1} defaultValue={product?.minOrder ?? 1} className={`${small} mt-1`} /></label>
            <label className="text-xs font-semibold text-muted">Step<input name="orderStep" type="number" min={1} defaultValue={product?.orderStep ?? 1} className={`${small} mt-1`} /></label>
            <label className="text-xs font-semibold text-muted">Maximum<input name="maxOrder" type="number" min={0} defaultValue={product?.maxOrder ?? ''} placeholder="none" className={`${small} mt-1`} /></label>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="trackStock" defaultChecked={product?.trackStock ?? true} className="accent-chili-500" /> Track stock (orders reduce stock, cancellations add it back)</label>
          <label className="text-xs font-semibold text-muted">Low-stock alert at<input name="lowStockAt" type="number" min={0} defaultValue={product?.lowStockAt ?? 10} className={`${small} mt-1`} /></label>
        </section>
        <section className="card space-y-2 p-5">
          <h2 className="font-extrabold">Visibility</h2>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} className="accent-chili-500" /> Active (shown in the shop)</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="inStock" defaultChecked={product?.inStock ?? true} className="accent-chili-500" /> Available to order</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured ?? false} className="accent-chili-500" /> Featured on home page</label>
        </section>
        <FormMessage state={state} />
        {Object.keys(e).length > 0 && <p role="alert" className="rounded-xl bg-chili-50 p-3 text-sm text-chili-700 dark:bg-chili-500/10">Please fix the highlighted fields.</p>}
        <Button type="submit" variant="brand" size="lg" className="w-full" disabled={pending}>{pending ? 'Saving…' : isNew ? 'Create product' : 'Save changes'}</Button>
      </aside>
    </form>
  );
}
