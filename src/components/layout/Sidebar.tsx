import { getCategories } from '@/lib/catalog/repository';
import { PhoneIcon } from '@/components/ui/icons';
import { CategoryNav } from './CategoryNav';

export async function Sidebar() {
  const categories = await getCategories();
  return (
    <aside className="sticky top-[120px] hidden h-[calc(100dvh-136px)] w-60 shrink-0 flex-col overflow-y-auto border-r border-line/10 py-5 pr-4 lg:flex">
      <CategoryNav categories={categories} />
      <a href="tel:+8801700000000" className="mt-auto flex items-center gap-3 rounded-2xl bg-cocoa-600 p-4 text-xs text-primary-100 hover:bg-cocoa-700">
        <span className="grid size-9 place-items-center rounded-xl bg-primary-500 text-cocoa-700"><PhoneIcon width={18} height={18} /></span>
        <span><b className="block text-sm text-white">Bulk order?</b>Call +880 1700-000000</span>
      </a>
    </aside>
  );
}
