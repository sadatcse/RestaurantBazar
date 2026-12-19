'use client';
import Link from 'next/link';
import { useActionState } from 'react';
import { registerAction } from '@/features/auth/actions';
import { Button } from '@/components/ui/Button';
import { Field, FormMessage, TextInput, fieldAria, inputClass } from '@/components/ui/Field';

export function RegisterForm({ next, areas }: { next?: string; areas: string[] }) {
  const [state, action, pending] = useActionState(registerAction, undefined);
  const e = state?.errors ?? {};
  return (
    <form action={action} className="mx-auto max-w-lg space-y-4" noValidate>
      <div>
        <p className="eyebrow">Business account</p>
        <h2 className="mt-1 text-2xl font-extrabold">Create your restaurant account</h2>
        <p className="mt-1 text-sm text-muted">Free. Takes a minute.</p>
      </div>
      {next && <input type="hidden" name="next" value={next} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="restaurantName" label="Restaurant / business name" error={e.restaurantName}><TextInput name="restaurantName" error={e.restaurantName} autoComplete="organization" /></Field>
        <Field name="name" label="Your name" error={e.name}><TextInput name="name" error={e.name} autoComplete="name" /></Field>
        <Field name="phone" label="Mobile number" error={e.phone}><TextInput name="phone" error={e.phone} inputMode="tel" autoComplete="username" placeholder="01XXXXXXXXX" /></Field>
        <Field name="email" label="Email (optional)" error={e.email}><TextInput name="email" error={e.email} type="email" autoComplete="email" /></Field>
        <Field name="area" label="Area" error={e.area}>
          <select {...fieldAria('area', e.area)} className={inputClass} defaultValue=""><option value="" disabled>Choose area</option>{areas.map((a) => <option key={a}>{a}</option>)}</select>
        </Field>
        <Field name="address" label="Delivery address" error={e.address}><TextInput name="address" error={e.address} autoComplete="street-address" placeholder="House, road, block" /></Field>
        <Field name="password" label="Password" error={e.password} hint="At least 8 characters"><TextInput name="password" error={e.password} type="password" autoComplete="new-password" /></Field>
        <Field name="confirm" label="Confirm password" error={e.confirm}><TextInput name="confirm" error={e.confirm} type="password" autoComplete="new-password" /></Field>
      </div>
      <div>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="agree" className="mt-1 accent-chili-500" aria-describedby={e.agree ? 'agree-err' : undefined} />
          <span>I agree to the <Link href="/legal/terms-of-use" className="font-semibold text-chili-600 underline">Terms of Use</Link>, <Link href="/legal/privacy-policy" className="font-semibold text-chili-600 underline">Privacy Policy</Link> and <Link href="/legal/refund-policy" className="font-semibold text-chili-600 underline">Refund Policy</Link>.</span>
        </label>
        {e.agree && <p id="agree-err" className="mt-1 text-xs font-medium text-chili-600">{e.agree}</p>}
      </div>
      <FormMessage state={state} />
      <Button type="submit" variant="brand" size="lg" className="w-full" disabled={pending} aria-busy={pending}>{pending ? 'Creating account…' : 'Create account'}</Button>
      <p className="text-center text-sm text-muted">Already have an account? <Link href={next ? `/login?next=${encodeURIComponent(next)}` : '/login'} className="font-semibold text-chili-600 hover:underline">Log in</Link></p>
    </form>
  );
}
