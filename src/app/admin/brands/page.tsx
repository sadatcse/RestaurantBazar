import Image from 'next/image';
import Link from 'next/link';
import { getBrandsAll } from '@/lib/catalog/repository';
import { deleteBrandAction } from '@/features/admin/catalog';
import { unoptimized } from '@/lib/img';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { BrandForm } from '@/components/admin/EntityForms';
import { ConfirmForm } from '@/components/admin/ActionForm';
import { ButtonLink } from '@/components/ui/Button';
import { EditIcon, TrashIcon } from '@/components/ui/icons';

export const metadata = { title: 'Brands' };

export default async function AdminBrands({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string; deleted?: string }> }) {
  const sp = await searchParams;
  const brands = await getBrandsAll();
  const editing = sp.edit ? brands.find((b) => b.id === Number(sp.edit)) : undefined;
  return (
    <>
      <PageTitle title="Brands" subtitle={`${brands.length} brands`} actions={editing && <ButtonLink href="/admin/brands" variant="secondary">+ New brand</ButtonLink>} />
      {(sp.saved || sp.deleted) && <p role="status" className="mb-4 rounded-xl bg-leaf-50 p-3 text-sm text-leaf-600 dark:bg-leaf-500/15">{sp.saved ? 'Brand saved.' : 'Brand deleted (its products now have no brand).'}</p>}
      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
          {brands.map((b) => (
            <li key={b.id} className={`card flex items-center gap-3 p-3 ${editing?.id === b.id ? 'ring-2 ring-primary-500' : ''}`}>
              <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-surface-2">{b.logo && <Image src={b.logo} alt="" fill sizes="56px" className="object-contain" unoptimized={unoptimized(b.logo)} />}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-ink">{b.name}</span>
                <span className="block text-xs text-muted">{b.productCount} products{b.isFeatured ? ' · featured' : ''}{!b.isActive ? ' · inactive' : ''}</span>
              </span>
              <Link href={`/admin/brands?edit=${b.id}`} className="rounded-lg p-1.5 hover:bg-surface-2" aria-label={`Edit ${b.name}`}><EditIcon width={16} height={16} /></Link>
              <ConfirmForm action={deleteBrandAction} confirm={`Delete brand “${b.name}”? Its products stay, without a brand.`}>
                <input type="hidden" name="id" value={b.id} />
                <button type="submit" className="rounded-lg p-1.5 text-chili-600 hover:bg-chili-50 dark:hover:bg-chili-500/10" aria-label={`Delete ${b.name}`}><TrashIcon width={16} height={16} /></button>
              </ConfirmForm>
            </li>
          ))}
        </ul>
        <div className="xl:sticky xl:top-24 xl:self-start">
          <BrandForm key={editing?.id ?? 'new'} b={editing && { id: editing.id, slug: editing.slug, name: editing.name, description: editing.description, isFeatured: editing.isFeatured, isActive: editing.isActive }} />
        </div>
      </div>
    </>
  );
}
