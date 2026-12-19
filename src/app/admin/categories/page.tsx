import Image from 'next/image';
import Link from 'next/link';
import { flattenTree, getCategoryTreeAll } from '@/lib/catalog/repository';
import { deleteCategoryAction } from '@/features/admin/catalog';
import { unoptimized } from '@/lib/img';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { CategoryForm } from '@/components/admin/EntityForms';
import { ConfirmForm } from '@/components/admin/ActionForm';
import { ButtonLink } from '@/components/ui/Button';
import { EditIcon, TrashIcon } from '@/components/ui/icons';

export const metadata = { title: 'Categories' };

export default async function AdminCategories({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string; deleted?: string; error?: string }> }) {
  const sp = await searchParams;
  const flat = flattenTree(await getCategoryTreeAll());
  const editing = sp.edit ? flat.find((c) => c.id === Number(sp.edit)) : undefined;
  return (
    <>
      <PageTitle title="Categories" subtitle={`${flat.length} categories · drag-free ordering with the “Order” number`} actions={editing && <ButtonLink href="/admin/categories" variant="secondary">+ New category</ButtonLink>} />
      {sp.saved && <p role="status" className="mb-4 rounded-xl bg-leaf-50 p-3 text-sm text-leaf-600 dark:bg-leaf-500/15">Category saved.</p>}
      {sp.deleted && <p role="status" className="mb-4 rounded-xl bg-leaf-50 p-3 text-sm text-leaf-600 dark:bg-leaf-500/15">Category deleted.</p>}
      {sp.error && <p role="alert" className="mb-4 rounded-xl bg-chili-50 p-3 text-sm text-chili-700 dark:bg-chili-500/10">{sp.error}</p>}
      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <div className="card overflow-hidden">
          <ul className="divide-y divide-line/10">
            {flat.map((c) => (
              <li key={c.id} className={`flex items-center gap-3 px-4 py-2.5 ${editing?.id === c.id ? 'bg-primary-50 dark:bg-primary-500/10' : ''}`} style={{ paddingLeft: `${16 + c.depth * 28}px` }}>
                {c.depth > 0 && <span className="text-muted" aria-hidden>└</span>}
                <span className="relative size-9 shrink-0 overflow-hidden rounded-lg bg-surface-2">{c.image && <Image src={c.image} alt="" fill sizes="36px" className="object-cover" unoptimized={unoptimized(c.image)} />}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{c.name} {!c.isActive && <span className="ml-1 rounded bg-surface-2 px-1.5 text-[10px] text-muted">inactive</span>}</span>
                  <span className="block truncate text-xs text-muted">{c.nameBn} · {c.productCount} products · order {c.sortOrder}</span>
                </span>
                <Link href={`/category/${c.slug}`} target="_blank" className="hidden rounded-lg px-2 py-1 text-xs hover:bg-surface-2 sm:block">View</Link>
                <Link href={`/admin/categories?edit=${c.id}`} className="rounded-lg p-1.5 hover:bg-surface-2" aria-label={`Edit ${c.name}`}><EditIcon width={16} height={16} /></Link>
                <ConfirmForm action={deleteCategoryAction} confirm={`Delete “${c.name}”? Only empty categories can be deleted.`}>
                  <input type="hidden" name="id" value={c.id} />
                  <button type="submit" className="rounded-lg p-1.5 text-chili-600 hover:bg-chili-50 dark:hover:bg-chili-500/10" aria-label={`Delete ${c.name}`}><TrashIcon width={16} height={16} /></button>
                </ConfirmForm>
              </li>
            ))}
          </ul>
        </div>
        <div className="xl:sticky xl:top-24 xl:self-start">
          <CategoryForm key={editing?.id ?? 'new'} parents={flat.map((c) => ({ id: c.id, name: c.name, depth: c.depth }))}
            c={editing && { id: editing.id, parentId: editing.parentId, slug: editing.slug, name: editing.name, nameBn: editing.nameBn, blurb: editing.blurb, tone: editing.tone, sortOrder: editing.sortOrder, isActive: editing.isActive, image: editing.image }} />
        </div>
      </div>
    </>
  );
}
