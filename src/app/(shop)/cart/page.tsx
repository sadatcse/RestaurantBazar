'use client';
import { cartSubtotal, useCart, useHydrated } from '@/features/cart/store';
import { CartLines } from '@/components/cart/CartLines';
import { OrderSummary } from '@/components/cart/OrderSummary';
import { ButtonLink } from '@/components/ui/Button';

export default function CartPage() {
  const lines = useCart((s) => s.lines);
  const hydrated = useHydrated();
  return (
    <>
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight sm:text-3xl">My cart</h1>
      {!hydrated ? (
        <div className="card h-48 animate-pulse" />
      ) : lines.length ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="card overflow-hidden"><CartLines lines={lines} /></div>
          <div><OrderSummary subtotal={cartSubtotal(lines)} fee={null}><ButtonLink href="/checkout" variant="brand" size="lg" className="w-full">Proceed to checkout</ButtonLink></OrderSummary></div>
        </div>
      ) : (
        <div className="card grid place-items-center gap-3 p-12 text-center">
          <p className="text-lg font-bold text-ink">Your cart is empty</p>
          <ButtonLink href="/products">Start shopping</ButtonLink>
        </div>
      )}
    </>
  );
}
