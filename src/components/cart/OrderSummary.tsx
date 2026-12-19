'use client';
import { deliveryFeeFor } from '@/features/checkout/schema';
import { formatTk } from '@/lib/money';

export function OrderSummary({ subtotal, children }: { subtotal: number; children?: React.ReactNode }) {
  const fee = deliveryFeeFor(subtotal);
  return (
    <div className="card space-y-3 p-5">
      <h2 className="text-lg font-extrabold">Order summary</h2>
      <div className="flex justify-between text-sm"><span>Subtotal</span><span className="font-semibold text-ink">{formatTk(subtotal)}</span></div>
      <div className="flex justify-between text-sm"><span>Delivery</span><span className="font-semibold text-ink">{fee ? formatTk(fee) : 'Free'}</span></div>
      <div className="flex justify-between border-t border-line/10 pt-3 text-base"><span className="font-bold text-ink">Total</span><span className="text-xl font-extrabold text-ink">{formatTk(subtotal + fee)}</span></div>
      {children}
    </div>
  );
}
