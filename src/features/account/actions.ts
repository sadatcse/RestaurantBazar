'use server';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/server/auth';
import { changeOrderStatus, OrderActionError } from '@/lib/server/orders';
import { revalidateTag } from 'next/cache';
import { CATALOG_TAG } from '@/lib/catalog/repository';

export async function cancelMyOrderAction(_: unknown, form: FormData): Promise<{ message?: string; ok?: boolean }> {
  const user = await getCurrentUser();
  if (!user || user.role !== 'customer') return { message: 'Please log in again.' };
  const orderNo = String(form.get('orderNo') ?? '');
  try {
    await changeOrderStatus(orderNo, 'cancelled', { userId: user.id, role: 'customer' }, 'Cancelled by customer');
  } catch (e) {
    if (e instanceof OrderActionError) return { message: e.message };
    throw e;
  }
  revalidateTag(CATALOG_TAG, { expire: 0 });
  revalidatePath(`/account/orders/${orderNo}`);
  return { ok: true, message: 'Order cancelled.' };
}
