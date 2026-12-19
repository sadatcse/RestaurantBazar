'use client';
import { useRef, useState } from 'react';
import { checkoutSchema, DELIVERY_SLOTS, type CheckoutInput } from '@/features/checkout/schema';
import { cartSubtotal, useCart } from '@/features/cart/store';
import { formatTk } from '@/lib/money';
import { Button, ButtonLink } from '@/components/ui/Button';
import { CheckIcon } from '@/components/ui/icons';
import { OrderSummary } from '@/components/cart/OrderSummary';

const AREAS = ['Dhanmondi', 'Mohammadpur', 'Gulshan', 'Banani', 'Uttara', 'Mirpur', 'Bashundhara', 'Motijheel', 'Old Dhaka', 'Other'];
const SLOT_LABEL: Record<(typeof DELIVERY_SLOTS)[number], string> = { morning: 'Morning (8–11 AM)', afternoon: 'Afternoon (12–4 PM)', evening: 'Evening (5–9 PM)' };
type Errors = Partial<Record<keyof CheckoutInput | 'form', string>>;

const input = 'h-11 w-full rounded-xl border border-line/15 bg-surface px-3 text-base text-ink sm:text-sm focus:border-chili-500 focus:outline-none aria-[invalid=true]:border-chili-500';

export function CheckoutForm() {
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<{ orderNo: string; total: number; demo?: boolean } | null>(null);
  const keyRef = useRef<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  if (done) {
    return (
      <div className="card mx-auto grid max-w-lg place-items-center gap-3 p-10 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-leaf-500 text-white"><CheckIcon width={32} height={32} /></span>
        <h1 className="text-2xl font-extrabold">Order placed!</h1>
        <p>Order number <b className="text-ink">{done.orderNo}</b> · {formatTk(done.total)}</p>
        <p className="text-sm text-muted">Our team will call you to confirm the delivery time.</p>
        {done.demo && <p className="rounded-xl bg-primary-100 px-3 py-2 text-xs text-cocoa-700 dark:bg-primary-500/15 dark:text-primary-300">Demo mode: the database is not connected yet, so this order was not saved.</p>}
        <ButtonLink href="/products">Continue shopping</ButtonLink>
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

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = checkoutSchema.safeParse(data);
    if (!parsed.success) {
      const errs: Errors = {};
      for (const i of parsed.error.issues) errs[i.path[0] as keyof CheckoutInput] ??= i.message;
      setErrors(errs);
      const first = Object.keys(errs)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setPending(true);
    keyRef.current ??= crypto.randomUUID(); // same key across retries of this attempt
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': keyRef.current },
        body: JSON.stringify({ ...parsed.data, items: lines.map((l) => ({ sku: l.sku, qty: l.qty })) }),
        signal: AbortSignal.timeout(20_000),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setErrors({ form: body?.error?.message ?? 'Could not place the order. Please try again.' });
        // Keep the key after 5xx/409 so a retry can't create a second order; new key after a 4xx fix.
        if (res.status < 500 && res.status !== 409) keyRef.current = null;
        return;
      }
      keyRef.current = null;
      clear();
      setDone(body.data);
      window.scrollTo({ top: 0 });
    } catch {
      setErrors({ form: 'Network problem — your order may still be processing. Please check before trying again, or call us.' });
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

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="card space-y-4 p-5 sm:p-6">
        <h2 className="text-lg font-extrabold">Delivery details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {field('restaurantName', 'Restaurant / business name', <input {...aria('restaurantName')} className={input} autoComplete="organization" />)}
          {field('contactName', 'Contact person', <input {...aria('contactName')} className={input} autoComplete="name" />)}
          {field('phone', 'Mobile number', <input {...aria('phone')} className={input} inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" />)}
          {field('area', 'Area', <select {...aria('area')} className={input} defaultValue=""><option value="" disabled>Choose area</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select>)}
        </div>
        {field('address', 'Full address', <textarea {...aria('address')} rows={3} className={`${input} h-auto py-2`} autoComplete="street-address" placeholder="House, road, block, landmark" />)}
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-ink">Delivery time</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {DELIVERY_SLOTS.map((s, i) => (
              <label key={s} className="flex cursor-pointer items-center gap-2 rounded-xl border border-line/15 p-3 text-sm has-[:checked]:border-chili-500 has-[:checked]:bg-chili-50 dark:has-[:checked]:bg-chili-500/10">
                <input type="radio" name="deliverySlot" value={s} defaultChecked={i === 0} className="accent-chili-500" /> {SLOT_LABEL[s]}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-ink">Payment</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {[['cod', 'Cash on delivery'], ['bkash', 'bKash on delivery'], ['nagad', 'Nagad on delivery']].map(([v, l], i) => (
              <label key={v} className="flex cursor-pointer items-center gap-2 rounded-xl border border-line/15 p-3 text-sm has-[:checked]:border-chili-500 has-[:checked]:bg-chili-50 dark:has-[:checked]:bg-chili-500/10">
                <input type="radio" name="paymentMethod" value={v} defaultChecked={i === 0} className="accent-chili-500" /> {l}
              </label>
            ))}
          </div>
        </fieldset>
        {field('note', 'Note for delivery (optional)', <input {...aria('note')} className={input} maxLength={500} />)}
      </div>
      <div className="space-y-4">
        <OrderSummary subtotal={cartSubtotal(lines)}>
          <p className="text-xs text-muted">{lines.length} items · final prices are confirmed by the server.</p>
          {errors.form && <p role="alert" className="rounded-xl bg-chili-50 p-3 text-sm text-chili-700 dark:bg-chili-500/10 dark:text-chili-400">{errors.form}</p>}
          <Button type="submit" variant="brand" size="lg" className="w-full" disabled={pending} aria-busy={pending}>
            {pending ? 'Placing order…' : 'Place order'}
          </Button>
        </OrderSummary>
      </div>
    </form>
  );
}
