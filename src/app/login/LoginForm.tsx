'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { PhoneIcon } from '@/components/ui/icons';

export function LoginForm() {
  const [msg, setMsg] = useState('');
  return (
    <form
      className="mx-auto max-w-sm space-y-5"
      onSubmit={(e) => { e.preventDefault(); setMsg('Business accounts open soon. For now you can order as a guest — we will call to confirm.'); }}
    >
      <div>
        <p className="eyebrow">Business account</p>
        <h2 className="mt-1 text-2xl font-extrabold">Login with your mobile</h2>
        <p className="mt-1 text-sm text-muted">We will send a one-time code by SMS.</p>
      </div>
      <div>
        <label htmlFor="login-phone" className="mb-1 block text-sm font-semibold text-ink">Mobile number</label>
        <div className="relative">
          <PhoneIcon className="absolute left-3 top-3 text-muted" />
          <input id="login-phone" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" className="h-11 w-full rounded-xl border border-line/15 bg-surface pl-10 pr-3 text-base text-ink focus:border-chili-500 focus:outline-none sm:text-sm" />
        </div>
      </div>
      <Button type="submit" variant="brand" size="lg" className="w-full">Send code</Button>
      {msg && <p role="status" className="rounded-xl bg-primary-100 p-3 text-sm text-cocoa-700 dark:bg-primary-500/15 dark:text-primary-300">{msg}</p>}
      <p className="text-center text-xs text-muted">New restaurant? Call <a className="font-semibold text-chili-600" href="tel:+8801700000000">+880 1700-000000</a></p>
    </form>
  );
}
