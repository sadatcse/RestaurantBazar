import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getSettings } from '@/lib/server/settings';
import { completePayment, failPayment, orderNoForTran } from '@/lib/server/payments';
import { bkashExecute } from '@/lib/server/payments/bkash';
import { siteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

/** bKash redirects the customer here after the payment page. */
export async function GET(req: NextRequest) {
  const tranId = req.nextUrl.searchParams.get('tran') ?? '';
  const paymentID = req.nextUrl.searchParams.get('paymentID') ?? '';
  const status = req.nextUrl.searchParams.get('status');
  const orderNo = tranId ? await orderNoForTran(tranId) : null;
  const back = (s: string) => NextResponse.redirect(`${siteUrl()}/payment/result?status=${s}${orderNo ? `&order=${orderNo}` : ''}`, 303);
  if (!tranId || !paymentID) return back('failed');
  if (status !== 'success') { await failPayment(tranId, status === 'cancel' ? 'cancelled' : 'failed', { status }); return back(status === 'cancel' ? 'cancelled' : 'failed'); }
  try {
    const r = await bkashExecute((await getSettings()).payments.bkash, paymentID);
    if (r.transactionStatus === 'Completed' && r.trxID) {
      await completePayment(tranId, r.trxID, Math.round(Number(r.amount) * 100), r);
      return back('success');
    }
    await failPayment(tranId, 'failed', r);
  } catch (e) {
    console.error(JSON.stringify({ level: 'error', where: 'bkash', err: String(e) }));
  }
  return back('failed');
}
