import Link from 'next/link';
import { listDeliveryAreas } from '@/lib/server/settings';
import { deleteAreaAction } from '@/features/admin/people';
import { formatTk } from '@/lib/money';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { AreaForm } from '@/components/admin/SettingsForms';
import { ConfirmForm } from '@/components/admin/ActionForm';
import { ButtonLink } from '@/components/ui/Button';
import { EditIcon, TrashIcon } from '@/components/ui/icons';

export const metadata = { title: 'Delivery areas' };
export default async function Areas({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string }> }) {
  const sp = await searchParams;
  const areas = await listDeliveryAreas(true);
  const editing = areas.find((a) => a.id === Number(sp.edit));
  return (
    <>
      <PageTitle title="Delivery areas" subtitle={`${areas.filter((a) => a.isActive).length} of ${areas.length} areas of Dhaka are open for delivery`} actions={editing && <ButtonLink href="/admin/settings/areas" variant="secondary">+ New area</ButtonLink>} />
      {sp.saved && <p role="status" className="mb-4 rounded-xl bg-leaf-50 p-3 text-sm text-leaf-600 dark:bg-leaf-500/15">Area saved.</p>}
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <ul className="card divide-y divide-line/10">
          {areas.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
              <span className={`size-2.5 rounded-full ${a.isActive ? 'bg-leaf-500' : 'bg-line/30'}`} aria-hidden />
              <span className="flex-1"><b className="text-ink">{a.name}</b> <span className="font-bn text-muted">{a.nameBn}</span>{!a.isActive && <span className="ml-2 text-xs text-muted">(not delivering)</span>}</span>
              <span className="tabular-nums">{formatTk(a.fee)}{a.minOrder ? <span className="text-xs text-muted"> · min {formatTk(a.minOrder)}</span> : ''}</span>
              <Link href={`/admin/settings/areas?edit=${a.id}`} className="rounded-lg p-1.5 hover:bg-surface-2" aria-label={`Edit ${a.name}`}><EditIcon width={16} height={16} /></Link>
              <ConfirmForm action={deleteAreaAction} confirm={`Delete ${a.name}?`}><input type="hidden" name="id" value={a.id} /><button className="rounded-lg p-1.5 text-chili-600 hover:bg-chili-50 dark:hover:bg-chili-500/10" aria-label={`Delete ${a.name}`}><TrashIcon width={16} height={16} /></button></ConfirmForm>
            </li>
          ))}
        </ul>
        <div><AreaForm key={editing?.id ?? 'new'} a={editing} /></div>
      </div>
    </>
  );
}
