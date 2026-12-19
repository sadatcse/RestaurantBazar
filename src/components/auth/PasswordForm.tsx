'use client';
import { useActionState } from 'react';
import { changePasswordAction } from '@/features/auth/actions';
import { Button } from '@/components/ui/Button';
import { Field, FormMessage, TextInput } from '@/components/ui/Field';

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, undefined);
  const e = state?.errors ?? {};
  return (
    <form action={action} className="card max-w-md space-y-4 p-5" noValidate>
      <Field name="current" label="Current password" error={e.current}><TextInput name="current" error={e.current} type="password" autoComplete="current-password" /></Field>
      <Field name="password" label="New password" error={e.password} hint="At least 8 characters"><TextInput name="password" error={e.password} type="password" autoComplete="new-password" /></Field>
      <Field name="confirm" label="Confirm new password" error={e.confirm}><TextInput name="confirm" error={e.confirm} type="password" autoComplete="new-password" /></Field>
      <FormMessage state={state} />
      <Button type="submit" variant="brand" disabled={pending}>{pending ? 'Saving…' : 'Change password'}</Button>
    </form>
  );
}
