'use server';
import { revalidatePath } from 'next/cache';
import { assertAdmin } from '@/lib/server/auth';
import { getSettingsForAdmin, saveSection } from '@/lib/server/settings';
import { hasAppSecret } from '@/lib/server/crypto';
import type { StoreSettings } from '@/lib/settings/defaults';
import { bool, settingsChanged, str, tkToPoisha, type ActionState } from './common';

export async function saveGeneralAction(_: ActionState, f: FormData): Promise<ActionState> {
  await assertAdmin();
  const free = tkToPoisha(f.get('freeDeliveryFrom'));
  const min = tkToPoisha(f.get('minOrder'));
  if (free === null || Number.isNaN(free) || min === null || Number.isNaN(min)) return { message: 'Enter delivery amounts in taka' };
  await saveSection('store', { name: str(f, 'name', 120), tagline: str(f, 'tagline', 200), phone: str(f, 'phone', 40), email: str(f, 'email', 190), address: str(f, 'address', 300), hours: str(f, 'hours', 120), facebook: str(f, 'facebook', 300) });
  await saveSection('delivery', { freeDeliveryFrom: free, minOrder: min, sameDayCutoff: str(f, 'sameDayCutoff', 10) || '12:00', note: str(f, 'deliveryNote', 300) });
  await saveSection('chat', { whatsappEnabled: bool(f, 'whatsappEnabled'), whatsappNumber: str(f, 'whatsappNumber', 20).replace(/\D/g, ''), whatsappMessage: str(f, 'whatsappMessage', 300), messengerUrl: str(f, 'messengerUrl', 300) });
  await saveSection('seo', { title: str(f, 'seoTitle', 120), description: str(f, 'seoDescription', 300), keywords: str(f, 'seoKeywords', 500) });
  settingsChanged();
  revalidatePath('/admin/settings');
  return { ok: true, message: 'Settings saved.' };
}

export async function savePaymentsAction(_: ActionState, f: FormData): Promise<ActionState> {
  await assertAdmin();
  const cur = await getSettingsForAdmin();
  const secret = (k: string) => String(f.get(k) ?? '').trim();
  const anySecret = ['bkash.appSecret', 'bkash.password', 'nagad.merchantPrivateKey', 'sslcommerz.storePassword'].some((k) => secret(k));
  if (anySecret && !hasAppSecret()) return { message: 'Set APP_SECRET (32+ characters) in the server env file before saving gateway secrets.' };
  const mode = (k: string) => (str(f, k) === 'live' ? 'live' : 'sandbox') as 'live' | 'sandbox';
  const p: StoreSettings['payments'] = {
    cod: { enabled: bool(f, 'cod.enabled'), label: str(f, 'cod.label', 80) || cur.payments.cod.label },
    credit: { enabled: bool(f, 'credit.enabled'), label: str(f, 'credit.label', 80) || cur.payments.credit.label },
    bank: { enabled: bool(f, 'bank.enabled'), label: str(f, 'bank.label', 80) || 'Bank transfer', details: str(f, 'bank.details', 600) },
    bkash: { enabled: bool(f, 'bkash.enabled'), mode: mode('bkash.mode'), appKey: str(f, 'bkash.appKey', 200), username: str(f, 'bkash.username', 120), appSecret: secret('bkash.appSecret'), password: secret('bkash.password') },
    nagad: { enabled: bool(f, 'nagad.enabled'), mode: mode('nagad.mode'), merchantId: str(f, 'nagad.merchantId', 120), merchantNumber: str(f, 'nagad.merchantNumber', 20), pgPublicKey: str(f, 'nagad.pgPublicKey', 4000), merchantPrivateKey: secret('nagad.merchantPrivateKey') },
    sslcommerz: { enabled: bool(f, 'sslcommerz.enabled'), mode: mode('sslcommerz.mode'), storeId: str(f, 'sslcommerz.storeId', 120), storePassword: secret('sslcommerz.storePassword') },
  };
  if (!p.cod.enabled && !p.bkash.enabled && !p.sslcommerz.enabled && !p.bank.enabled) return { message: 'Keep at least one payment method enabled.' };
  await saveSection('payments', p);
  settingsChanged();
  revalidatePath('/admin/settings/payments');
  return { ok: true, message: 'Payment settings saved. Secrets are stored encrypted.' };
}
