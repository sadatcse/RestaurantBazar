'use client';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { loginAction } from '@/features/auth/actions';
import { Button } from '@/components/ui/Button';
import { Field, FormMessage, TextInput } from '@/components/ui/Field';

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(loginAction, undefined);
  const [show, setShow] = useState(false);
  const e = state?.errors ?? {};
  return (
    <form action={action} className="mx-auto max-w-sm space-y-5" noValidate>
      <div>
        <p className="eyebrow">Business account</p>
        <h2 className="mt-1 text-2xl font-extrabold">Log in</h2>
        <p className="mt-1 text-sm text-muted">Restaurants, delivery staff and admins all log in here.</p>
      </div>
      {next && <input type="hidden" name="next" value={next} />}
      <Field name="identifier" label="Mobile number or email" error={e.identifier}>
        <TextInput name="identifier" error={e.identifier} autoComplete="username" placeholder="01XXXXXXXXX or you@example.com" required />
      </Field>
      <Field name="password" label="Password" error={e.password}>
        <div className="relative">
          <TextInput name="password" error={e.password} type={show ? 'text' : 'password'} autoComplete="current-password" className="pr-16" required />
          <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-muted hover:bg-surface-2" aria-pressed={show}>
            {show ? 'Hide' : 'Show'}
          </button>
        </div>
      </Field>
      <FormMessage state={state} />
      <Button type="submit" variant="brand" size="lg" className="w-full" disabled={pending} aria-busy={pending}>{pending ? 'Logging in…' : 'Log in'}</Button>
      <p className="text-center text-sm text-muted">
        New restaurant? <Link href={next ? `/register?next=${encodeURIComponent(next)}` : '/register'} className="font-semibold text-chili-600 hover:underline">Create an account</Link>
      </p>
      <p className="text-center text-xs text-muted">Forgot your password? Call <a className="font-semibold text-chili-600" href="tel:+8801700000000">+880 1700-000000</a></p>
    </form>
  );
}
