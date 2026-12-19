'use client';
import { useActionState } from 'react';
import { updateProfileAction } from '@/features/auth/actions';
import type { SessionUser } from '@/lib/server/auth';
import { Button } from '@/components/ui/Button';
import { Field, FormMessage, TextInput, fieldAria, inputClass } from '@/components/ui/Field';

export function ProfileForm({ user, areas }: { user: SessionUser; areas: string[] }) {
  const [state, action, pending] = useActionState(updateProfileAction, undefined);
  const e = state?.errors ?? {};
  return (
    <form action={action} className="card max-w-2xl space-y-4 p-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="restaurantName" label="Restaurant / business name" error={e.restaurantName}><TextInput name="restaurantName" error={e.restaurantName} defaultValue={user.restaurantName} /></Field>
        <Field name="name" label="Your name" error={e.name}><TextInput name="name" error={e.name} defaultValue={user.name} /></Field>
        <Field name="email" label="Email" error={e.email}><TextInput name="email" error={e.email} type="email" defaultValue={user.email ?? ''} /></Field>
        <Field name="area" label="Area" error={e.area}>
          <select {...fieldAria('area', e.area)} className={inputClass} defaultValue={user.area}>{[...new Set([user.area, ...areas])].filter(Boolean).map((a) => <option key={a}>{a}</option>)}</select>
        </Field>
      </div>
      <Field name="address" label="Delivery address" error={e.address}><TextInput name="address" error={e.address} defaultValue={user.address} /></Field>
      <FormMessage state={state} />
      <Button type="submit" variant="brand" disabled={pending}>{pending ? 'Saving…' : 'Save profile'}</Button>
    </form>
  );
}
