'use client';
import { useActionState } from 'react';
import { saveBrandAction, saveCategoryAction } from '@/features/admin/catalog';
import { Button } from '@/components/ui/Button';
import { Field, FormMessage, inputClass } from '@/components/ui/Field';

const TONES = ['yellow', 'red', 'brown', 'orange', 'green', 'cream'];
const file = 'block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary-500 file:px-3 file:py-2 file:font-semibold file:text-cocoa-700';

export interface CategoryFormData { id?: number; parentId?: number | null; slug?: string; name?: string; nameBn?: string; blurb?: string; tone?: string; sortOrder?: number; isActive?: boolean; image?: string }

export function CategoryForm({ c, parents }: { c?: CategoryFormData; parents: { id: number; name: string; depth: number }[] }) {
  const [state, action, pending] = useActionState(saveCategoryAction, undefined);
  const e = state?.errors ?? {};
  return (
    <form action={action} className="card space-y-4 p-5" noValidate>
      <h2 className="font-extrabold">{c?.id ? `Edit “${c.name}”` : 'Add category'}</h2>
      {c?.id && <input type="hidden" name="id" value={c.id} />}
      <Field name="name" label="Name" error={e.name}><input id="name" name="name" defaultValue={c?.name} className={inputClass} /></Field>
      <Field name="nameBn" label="Bangla name"><input id="nameBn" name="nameBn" defaultValue={c?.nameBn} className={`${inputClass} font-bn`} lang="bn" /></Field>
      <Field name="parentId" label="Parent (leave empty for a main category)" error={e.parentId}>
        <select id="parentId" name="parentId" defaultValue={c?.parentId ?? ''} className={inputClass}><option value="">— Main category —</option>{parents.filter((p) => p.id !== c?.id).map((p) => <option key={p.id} value={p.id}>{'— '.repeat(p.depth)}{p.name}</option>)}</select>
      </Field>
      <Field name="blurb" label="Short description"><input id="blurb" name="blurb" defaultValue={c?.blurb} className={inputClass} maxLength={255} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field name="tone" label="Tile colour"><select id="tone" name="tone" defaultValue={c?.tone ?? 'cream'} className={inputClass}>{TONES.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field name="sortOrder" label="Order"><input id="sortOrder" name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 0} className={inputClass} /></Field>
      </div>
      <Field name="slug" label="URL slug" hint="Leave empty to create from the name"><input id="slug" name="slug" defaultValue={c?.slug} className={inputClass} /></Field>
      <Field name="image" label="Image (JPG/PNG/WebP, max 3 MB)" error={e.image}><input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp" className={file} /></Field>
      {c?.image && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="removeImage" className="accent-chili-500" /> Remove current image</label>}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={c?.isActive ?? true} className="accent-chili-500" /> Active (visible in the shop)</label>
      <FormMessage state={state} />
      <Button type="submit" variant="brand" disabled={pending}>{pending ? 'Saving…' : 'Save category'}</Button>
    </form>
  );
}

export interface BrandFormData { id?: number; slug?: string; name?: string; description?: string; isFeatured?: boolean; isActive?: boolean; sortOrder?: number }

export function BrandForm({ b }: { b?: BrandFormData }) {
  const [state, action, pending] = useActionState(saveBrandAction, undefined);
  const e = state?.errors ?? {};
  return (
    <form action={action} className="card space-y-4 p-5" noValidate>
      <h2 className="font-extrabold">{b?.id ? `Edit “${b.name}”` : 'Add brand'}</h2>
      {b?.id && <input type="hidden" name="id" value={b.id} />}
      <Field name="name" label="Brand name" error={e.name}><input id="name" name="name" defaultValue={b?.name} className={inputClass} /></Field>
      <Field name="description" label="Description (shown on the brand page)"><textarea id="description" name="description" rows={3} defaultValue={b?.description} className={`${inputClass} h-auto py-2`} maxLength={500} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field name="slug" label="URL slug"><input id="slug" name="slug" defaultValue={b?.slug} className={inputClass} /></Field>
        <Field name="sortOrder" label="Order"><input id="sortOrder" name="sortOrder" type="number" defaultValue={b?.sortOrder ?? 0} className={inputClass} /></Field>
      </div>
      <Field name="logo" label="Logo (square, JPG/PNG/WebP)" error={e.logo}><input id="logo" name="logo" type="file" accept="image/jpeg,image/png,image/webp" className={file} /></Field>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isFeatured" defaultChecked={b?.isFeatured ?? false} className="accent-chili-500" /> Show in “Top brands” on the home page</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={b?.isActive ?? true} className="accent-chili-500" /> Active</label>
      <FormMessage state={state} />
      <Button type="submit" variant="brand" disabled={pending}>{pending ? 'Saving…' : 'Save brand'}</Button>
    </form>
  );
}
