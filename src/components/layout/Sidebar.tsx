import { getCategoryTree } from '@/lib/catalog/repository';
import { getPublicSettings } from '@/lib/server/settings';
import { telHref } from '@/lib/money';
import { PhoneIcon } from '@/components/ui/icons';
import { CategoryNav } from './CategoryNav';

export async function Sidebar() {
  const [categories, settings] = await Promise.all([getCategoryTree(), getPublicSettings()]);
  return (
    <aside className="sticky top-[120px] hidden h-[calc(100dvh-136px)] w-64 shrink-0 flex-col overflow-y-auto border-r border-line/10 py-5 pr-3 lg:flex">
      <CategoryNav categories={categories} />
      <a href={telHref(settings.store.phone)} className="mt-6 flex items-center gap-3 rounded-2xl bg-cocoa-600 p-4 text-xs text-primary-100 hover:bg-cocoa-700">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary-500 text-cocoa-700"><PhoneIcon width={18} height={18} /></span>
        <span><b className="block text-sm text-white">Bulk order?</b>Call {settings.store.phone}</span>
      </a>
    </aside>
  );
}
