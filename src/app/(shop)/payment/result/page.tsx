import type { Metadata } from 'next';
import { ButtonLink } from '@/components/ui/Button';

export const metadata: Metadata = { title: 'Payment', robots: { index: false } };

export default async function PaymentResult({ searchParams }: { searchParams: Promise<{ status?: string; order?: string }> }) {
  const { status, order } = await searchParams;
  const ok = status === 'success';
  const safeOrder = order && /^RB-[A-Z0-9-]{4,20}$/.test(order) ? order : undefined;
  return (
    <div className="card mx-auto grid max-w-lg place-items-center gap-3 p-10 text-center">
      <h1 className="text-2xl font-extrabold">{ok ? 'Payment successful' : status === 'cancelled' ? 'Payment cancelled' : 'Payment failed'}</h1>
      <p className="text-sm text-muted">{ok ? 'Thank you! Your payment is recorded against the order.' : 'Your order is saved. You can pay on delivery, or call us to try again.'}{safeOrder && <> Order <b className="text-ink">{safeOrder}</b>.</>}</p>
      <div className="flex flex-wrap justify-center gap-2">
        {safeOrder && <ButtonLink href={`/track-order?order=${safeOrder}`} variant="secondary">Track order</ButtonLink>}
        <ButtonLink href="/products">Continue shopping</ButtonLink>
      </div>
    </div>
  );
}
