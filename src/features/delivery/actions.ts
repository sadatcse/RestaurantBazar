'use server';
import { revalidatePath } from 'next/cache';
import { assertRole } from '@/lib/server/auth';
import { changeOrderStatus, deliverOrder, OrderActionError } from '@/lib/server/orders';
import { str, tkToPoisha, type ActionState } from '@/features/admin/common';

export async function startDeliveryAction(_: ActionState, f: FormData): Promise<ActionState> {
  const me = await assertRole('delivery');
  const orderNo = str(f, 'orderNo', 30);
  try { await changeOrderStatus(orderNo, 'out_for_delivery', { userId: me.id, role: 'delivery' }, 'Out for delivery'); }
  catch (e) { if (e instanceof OrderActionError) return { message: e.message }; throw e; }
  revalidatePath('/delivery', 'layout');
  return { ok: true, message: 'Marked out for delivery.' };
}

export async function completeDeliveryAction(_: ActionState, f: FormData): Promise<ActionState> {
  const me = await assertRole('delivery');
  const orderNo = str(f, 'orderNo', 30);
  const collected = tkToPoisha(f.get('collected')) ?? 0;
  if (Number.isNaN(collected)) return { message: 'Enter the amount you collected' };
  try {
    const r = await deliverOrder(orderNo, { userId: me.id, role: 'delivery' }, collected, str(f, 'method', 20) || 'cash', str(f, 'note', 200));
    revalidatePath('/delivery', 'layout');
    return { ok: true, message: `Delivered. Collected ৳${r.collected / 100}${r.due ? `; ৳${r.due / 100} left as due` : ''}.` };
  } catch (e) { if (e instanceof OrderActionError) return { message: e.message }; throw e; }
}
