import { flattenTree, getBrandsAll, getCategoryTreeAll } from '@/lib/catalog/repository';
import { PageTitle } from '@/components/dashboard/DashboardShell';
import { ProductForm } from '@/components/admin/ProductForm';

export const metadata = { title: 'Add product' };
export default async function NewProduct() {
  const [tree, brands] = await Promise.all([getCategoryTreeAll(), getBrandsAll()]);
  return (<><PageTitle title="Add product" /><ProductForm categories={flattenTree(tree).map((c) => ({ id: c.id, name: c.name, depth: c.depth }))} brands={brands.map((b) => ({ id: b.id, name: b.name }))} /></>);
}
