'use client';
import { useActionState, type ReactNode } from 'react';
import type { ActionState } from '@/features/admin/common';
import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/Field';

/** Small form bound to a server action, with pending state and a result message. */
export function ActionForm({ action, children, submit, className = '', variant = 'brand', confirm }: {
  action: (s: ActionState, f: FormData) => Promise<ActionState>; children?: ReactNode; submit: string; className?: string; variant?: 'brand' | 'primary' | 'secondary' | 'outline' | 'ghost'; confirm?: string;
}) {
  const [state, run, pending] = useActionState(action, undefined);
  return (
    <form action={run} className={`space-y-3 ${className}`} noValidate onSubmit={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}>
      {children}
      {state?.errors && <ul className="text-xs text-chili-600">{Object.values(state.errors).map((m) => <li key={m}>{m}</li>)}</ul>}
      <FormMessage state={state} />
      <Button type="submit" variant={variant} disabled={pending} aria-busy={pending}>{pending ? 'Saving…' : submit}</Button>
    </form>
  );
}

/** Plain form for actions that redirect (no state), with an optional browser confirm. */
export function ConfirmForm({ action, children, confirm, className = '' }: { action: (f: FormData) => Promise<void>; children: ReactNode; confirm: string; className?: string }) {
  return <form action={action} className={className} onSubmit={(e) => { if (!window.confirm(confirm)) e.preventDefault(); }}>{children}</form>;
}
