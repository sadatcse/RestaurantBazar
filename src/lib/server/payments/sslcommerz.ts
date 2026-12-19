import 'server-only';
import type { StoreSettings } from '@/lib/settings/defaults';
import type { PayableOrder } from './index';

/**
 * SSLCommerz hosted checkout (API v4). Docs: https://developer.sslcommerz.com/doc/v4/
 * Not tested against a live account here: test with your sandbox store before going live.
 */
const base = (mode: string) => (mode === 'live' ? 'https://securepay.sslcommerz.com' : 'https://sandbox.sslcommerz.com');

export async function sslcommerzInit(cfg: StoreSettings['payments']['sslcommerz'], { tranId, order, siteUrl }: { tranId: string; order: PayableOrder; siteUrl: string }) {
  const cb = `${siteUrl}/api/payments/sslcommerz`;
  const body = new URLSearchParams({
    store_id: cfg.storeId, store_passwd: cfg.storePassword, total_amount: (order.total / 100).toFixed(2), currency: 'BDT', tran_id: tranId,
    success_url: `${cb}?result=success`, fail_url: `${cb}?result=fail`, cancel_url: `${cb}?result=cancel`, ipn_url: `${cb}?result=ipn`,
    cus_name: order.contactName, cus_email: order.email || 'customer@restaurantbazar.com', cus_add1: order.address, cus_city: 'Dhaka', cus_country: 'Bangladesh', cus_phone: order.phone,
    shipping_method: 'Courier', ship_name: order.contactName, ship_add1: order.address, ship_city: 'Dhaka', ship_postcode: '1200', ship_country: 'Bangladesh',
    product_name: `Order ${order.orderNo}`, product_category: 'Food supply', product_profile: 'physical-goods', value_a: order.orderNo,
  });
  const res = await fetch(`${base(cfg.mode)}/gwprocess/v4/api.php`, { method: 'POST', body, signal: AbortSignal.timeout(20_000) });
  const data = (await res.json().catch(() => ({}))) as { status?: string; GatewayPageURL?: string; failedreason?: string };
  if (data.status !== 'SUCCESS' || !data.GatewayPageURL) throw new Error(`SSLCommerz: ${data.failedreason ?? 'could not start payment'}`);
  return data.GatewayPageURL;
}

/** Server-to-server validation of a val_id returned by SSLCommerz. */
export async function sslcommerzValidate(cfg: StoreSettings['payments']['sslcommerz'], valId: string) {
  const url = `${base(cfg.mode)}/validator/api/validationserverAPI.php?val_id=${encodeURIComponent(valId)}&store_id=${encodeURIComponent(cfg.storeId)}&store_passwd=${encodeURIComponent(cfg.storePassword)}&v=1&format=json`;
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  return (await res.json()) as { status: string; tran_id: string; amount: string; currency: string; bank_tran_id?: string };
}
