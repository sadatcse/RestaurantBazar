import 'server-only';
import type { StoreSettings } from '@/lib/settings/defaults';
import type { PayableOrder } from './index';

/**
 * bKash Tokenized Checkout (v1.2.0-beta). Docs: https://developer.bka.sh/
 * Not tested against a live merchant here: test with your sandbox credentials before going live.
 */
type Cfg = StoreSettings['payments']['bkash'];
const base = (mode: string) => (mode === 'live' ? 'https://tokenized.pay.bka.sh/v1.2.0-beta/tokenized/checkout' : 'https://tokenized.sandbox.bka.sh/v1.2.0-beta/tokenized/checkout');

let cached: { token: string; exp: number; key: string } | null = null;

async function grantToken(cfg: Cfg) {
  const key = `${cfg.mode}:${cfg.appKey}`;
  if (cached && cached.key === key && cached.exp > Date.now()) return cached.token;
  const res = await fetch(`${base(cfg.mode)}/token/grant`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', username: cfg.username, password: cfg.password },
    body: JSON.stringify({ app_key: cfg.appKey, app_secret: cfg.appSecret }),
    signal: AbortSignal.timeout(20_000),
  });
  const data = (await res.json().catch(() => ({}))) as { id_token?: string; expires_in?: number; statusMessage?: string };
  if (!data.id_token) throw new Error(`bKash token: ${data.statusMessage ?? 'failed'}`);
  cached = { token: data.id_token, exp: Date.now() + ((data.expires_in ?? 3600) - 120) * 1000, key };
  return data.id_token;
}

async function call<T>(cfg: Cfg, path: string, body: object): Promise<T> {
  const token = await grantToken(cfg);
  const res = await fetch(`${base(cfg.mode)}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: token, 'X-App-Key': cfg.appKey },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  return (await res.json()) as T;
}

export async function bkashCreate(cfg: Cfg, { tranId, order, siteUrl }: { tranId: string; order: PayableOrder; siteUrl: string }) {
  const data = await call<{ bkashURL?: string; paymentID?: string; statusMessage?: string }>(cfg, '/create', {
    mode: '0011', payerReference: order.phone, callbackURL: `${siteUrl}/api/payments/bkash?tran=${encodeURIComponent(tranId)}`,
    amount: (order.total / 100).toFixed(2), currency: 'BDT', intent: 'sale', merchantInvoiceNumber: tranId.slice(0, 40),
  });
  if (!data.bkashURL || !data.paymentID) throw new Error(`bKash: ${data.statusMessage ?? 'could not start payment'}`);
  return { url: data.bkashURL, paymentId: data.paymentID };
}

export async function bkashExecute(cfg: Cfg, paymentID: string) {
  return call<{ transactionStatus?: string; trxID?: string; amount?: string; statusMessage?: string; merchantInvoiceNumber?: string }>(cfg, '/execute', { paymentID });
}
