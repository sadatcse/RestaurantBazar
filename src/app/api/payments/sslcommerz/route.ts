import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getSettings } from '@/lib/server/settings';
import { completePayment, failPayment, orderNoForTran } from '@/lib/server/payments';
import { sslcommerzValidate } from '@/lib/server/payments/sslcommerz';
import { siteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

/** SSLCommerz posts here on success / fail / cancel, and for IPN. Every success is re-validated server-to-server. */
export async function POST(req: NextRequest) {
  const result = req.nextUrl.searchParams.get('result');
  const form = await req.formData();
  const tranId = String(form.get('tran_id') ?? '');
  const valId = String(form.get('val_id') ?? '');
  const raw = Object.fromEntries(form);
  const orderNo = tranId ? await orderNoForTran(tranId) : null;
  const back = (status: string) => NextResponse.redirect(`${siteUrl()}/payment/result?status=${status}${orderNo ? `&order=${orderNo}` : ''}`, 303);

  if ((result === 'success' || result === 'ipn') && valId) {
    const cfg = (await getSettings()).payments.sslcommerz;
    try {
      const v = await sslcommerzValidate(cfg, valId);
      if ((v.status === 'VALID' || v.status === 'VALIDATED') && v.tran_id === tranId && v.currency === 'BDT') {
        await completePayment(tranId, v.bank_tran_id ?? valId, Math.round(Number(v.amount) * 100), v);
        return result === 'ipn' ? NextResponse.json({ ok: true }) : back('success');
      }
    } catch (e) {
      console.error(JSON.stringify({ level: 'error', where: 'sslcommerz', err: String(e) }));
    }
    await failPayment(tranId, 'failed', raw);
    return result === 'ipn' ? NextResponse.json({ ok: false }) : back('failed');
  }
  if (tranId) await failPayment(tranId, result === 'cancel' ? 'cancelled' : 'failed', raw);
  return back(result === 'cancel' ? 'cancelled' : 'failed');
}
