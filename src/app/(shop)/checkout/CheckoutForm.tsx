'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { checkoutSchema, deliveryFee, DELIVERY_SLOTS, type CheckoutInput } from '@/features/checkout/schema';
import { SLOT_LABEL } from '@/features/orders/status';
import { cartSubtotal, useCart } from '@/features/cart/store';
import type { PublicSettings } from '@/lib/settings/defaults';
import { formatTk } from '@/lib/money';
import { Button, ButtonLink } from '@/components/ui/Button';
import { CheckIcon } from '@/components/ui/icons';
import { OrderSummary } from '@/components/cart/OrderSummary';
import { inputClass } from '@/components/ui/Field';

type Me = { name: string; restaurantName: string; phone: string; area: string; address: string };
type Area = { name: string; nameBn: string; fee: number; minOrder: number };
type Errors = Partial<Record<keyof CheckoutInput | 'form', string>>;

export function CheckoutForm({ areas, paymentMethods, freeFrom, minOrder, deliveryNote }: { areas: Area[]; paymentMethods: PublicSettings['paymentMethods']; freeFrom: number; minOrder: number; deliveryNote: string }) {
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<{ orderNo: string; total: number; signedIn?: boolean; paymentError?: string } | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [areaName, setAreaName] = useState('');
  const [method, setMethod] = useState(paymentMethods[0]?.id ?? 'cod');
  const keyRef = useRef<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const ac = new AbortController();
    fetch('/api/account/me', { signal: ac.signal }).then((r) => r.json()).then((b) => {
      const d = b?.data ?? null;
      setMe(d);
      if (d?.area) setAreaName(d.area);
    }).catch(() => {});
    return () => ac.abort();
  }, []);

  if (done) {
    return (
      <div className="card mx-auto grid max-w-lg place-items-center gap-3 p-10 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-leaf-500 text-white"><CheckIcon width={32} height={32} /></span>
        <h2 className="text-2xl font-extrabold">Order placed!</h2>
        <p>Order number <b className="text-ink">{done.orderNo}</b> · {formatTk(done.total)}</p>
        {done.paymentError && <p role="alert" className="rounded-xl bg-primary-100 p-3 text-sm text-cocoa-700 dark:bg-primary-500/15 dark:text-primary-300">{done.paymentError}</p>}
        <p className="text-sm text-muted">Our team will call you to confirm the delivery time.</p>
        <div className="flex flex-wrap justify-center gap-2">
          {done.signedIn ? <ButtonLink href={`/account/orders/${done.orderNo}`} variant="secondary">Track this order</ButtonLink>
            : <ButtonLink href={`/track-order?order=${done.orderNo}`} variant="secondary">Track this order</ButtonLink>}
          <ButtonLink href="/products">Continue shopping</ButtonLink>
        </div>
        {!done.signedIn && <p className="text-xs text-muted"><Link href="/register" className="font-semibold text-chili-600 underline">Create an account</Link> with the same mobile number to see all your orders.</p>}
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="card grid place-items-center gap-3 p-12 text-center">
        <p className="text-lg font-bold text-ink">Your cart is empty</p>
        <ButtonLink href="/products">Start shopping</ButtonLink>
      </div>
    );
  }

  const subtotal = cartSubtotal(lines);
  const area = areas.find((a) => a.name === areaName);
  const fee = area ? deliveryFee(subtotal, area.fee, freeFrom) : null;
  const needed = Math.max(minOrder, area?.minOrder ?? 0);
  const belowMin = subtotal < needed;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = checkoutSchema.safeParse(data);
    if (!parsed.success) {
      const errs: Errors = {};
      for (const i of parsed.error.issues) errs[i.path[0] as keyof CheckoutInput] ??= i.message;
      setErrors(errs);
      formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      return;
    }
    setErrors({});
    setPending(true);
    keyRef.current ??= crypto.randomUUID();
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': keyRef.current },
        body: JSON.stringify({ ...parsed.data, items: lines.map((l) => ({ sku: l.sku, qty: l.qty })) }),
        signal: AbortSignal.timeout(30_000),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setErrors({ form: body?.error?.message ?? 'Could not place the order. Please try again.' });
        if (res.status < 500 && res.status !== 409) keyRef.current = null;
        return;
      }
      keyRef.current = null;
      clear();
      if (body.data.paymentUrl) { window.location.assign(body.data.paymentUrl); return; }
      setDone(body.data);
      window.scrollTo({ top: 0 });
    } catch {
      setErrors({ form: 'Network problem — your order may still be processing. Please check “Track order” before trying again, or call us.' });
    } finally {
      setPending(false);
    }
  }

  const field = (name: keyof CheckoutInput, label: string, el: React.ReactNode) => (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-semibold text-ink">{label}</label>
      {el}
      {errors[name] && <p id={`${name}-err`} className="mt-1 text-xs font-medium text-chili-600 dark:text-chili-400">{errors[name]}</p>}
    </div>
  );
  const aria = (name: keyof CheckoutInput) => ({ id: name, name, 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? `${name}-err` : undefined });
  const radioCard = 'flex cursor-pointer items-start gap-2 rounded-xl border border-line/15 p-3 text-sm has-[:checked]:border-chili-500 has-[:checked]:bg-chili-50 dark:has-[:checked]:bg-chili-500/10';
  const selected = paymentMethods.find((m) => m.id === method);

  return (
    <form key={me ? 'me' : 'guest'} ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="card space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold">Delivery details</h2>
          {!me && <p className="text-xs text-muted">Have an account? <Link href="/login?next=/checkout" className="font-semibold text-chili-600 underline">Log in</Link> to fill this in.</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {field('restaurantName', 'Restaurant / business name', <input {...aria('restaurantName')} className={inputClass} autoComplete="organization" defaultValue={me?.restaurantName} />)}
          {field('contactName', 'Contact person', <input {...aria('contactName')} className={inputClass} autoComplete="name" defaultValue={me?.name} />)}
          {field('phone', 'Mobile number', <input {...aria('phone')} className={inputClass} inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" defaultValue={me?.phone} />)}
          {field('area', 'Delivery area', (
            <select {...aria('area')} className={inputClass} value={areaName} onChange={(e) => setAreaName(e.target.value)}>
              <option value="" disabled>Choose area</option>
              {areas.map((a) => <option key={a.name} value={a.name}>{a.name} — {a.fee ? formatTk(a.fee) : 'free'} delivery</option>)}
            </select>
          ))}
        </div>
        {field('address', 'Full address', <textarea {...aria('address')} rows={3} className={`${inputClass} h-auto py-2`} autoComplete="street-address" placeholder="House, road, block, landmark" defaultValue={me?.address} />)}
        <p className="text-xs text-muted">Don’t see your area? We deliver to these areas of Dhaka now. Call us for other areas. {deliveryNote}</p>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-ink">Delivery time</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {DELIVERY_SLOTS.map((s, i) => (<label key={s} className={radioCard}><input type="radio" name="deliverySlot" value={s} defaultChecked={i === 0} className="mt-0.5 accent-chili-500" /> {SLOT_LABEL[s]}</label>))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-ink">Payment</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {paymentMethods.map((m) => (
              <label key={m.id} className={radioCard}>
                <input type="radio" name="paymentMethod" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="mt-0.5 accent-chili-500" />
                <span>{m.label}</span>
              </label>
            ))}
          </div>
          {selected?.id === 'bank' && selected.details && <p className="mt-2 whitespace-pre-line rounded-xl bg-surface-2 p-3 text-xs">{selected.details}</p>}
          {selected?.id === 'credit' && <p className="mt-2 text-xs text-muted">The amount is added to your account statement. Available for approved business accounts within your credit limit.</p>}
          {['bkash', 'nagad', 'sslcommerz'].includes(selected?.id ?? '') && <p className="mt-2 text-xs text-muted">You will be taken to the secure payment page after placing the order.</p>}
        </fieldset>
        {field('note', 'Note for delivery (optional)', <input {...aria('note')} className={inputClass} maxLength={500} />)}
      </div>
      <div className="space-y-4 lg:sticky lg:top-32 lg:self-start">
        <OrderSummary subtotal={subtotal} fee={fee}>
          <p className="text-xs text-muted">{lines.length} items · final prices are confirmed by the server.</p>
          {belowMin && <p className="rounded-xl bg-primary-100 p-3 text-xs text-cocoa-700 dark:bg-primary-500/15 dark:text-primary-300">Minimum order{area ? ` for ${area.name}` : ''} is {formatTk(needed)}. Add {formatTk(needed - subtotal)} more.</p>}
          {errors.form && <p role="alert" className="rounded-xl bg-chili-50 p-3 text-sm text-chili-700 dark:bg-chili-500/10 dark:text-chili-400">{errors.form}</p>}
          <Button type="submit" variant="brand" size="lg" className="w-full" disabled={pending || belowMin} aria-busy={pending}>
            {pending ? 'Placing order…' : ['bkash', 'nagad', 'sslcommerz'].includes(method) ? 'Place order & pay' : 'Place order'}
          </Button>
          <p className="text-center text-[11px] text-muted">By placing the order you agree to our <Link href="/legal/terms-of-use" className="underline">Terms</Link> and <Link href="/legal/refund-policy" className="underline">Refund Policy</Link>.</p>
        </OrderSummary>
      </div>
    </form>
  );
}
