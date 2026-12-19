'use client';
import { useActionState } from 'react';
import { saveStaffAction } from '@/features/admin/people';
import { Button } from '@/components/ui/Button';
import { Field, FormMessage, inputClass } from '@/components/ui/Field';

export function StaffForm({ s }: { s?: { id: number; name: string; phone: string; email: string | null; isActive: boolean; role: string } }) {
  const [state, action, pending] = useActionState(saveStaffAction, undefined);
  const e = state?.errors ?? {};
  return (
    <form action={action} className="card space-y-4 p-5" noValidate>
      <h2 className="font-extrabold">{s ? `Edit ${s.name}` : 'Add staff member'}</h2>
      {s && <input type="hidden" name="id" value={s.id} />}
      {!s && <Field name="role" label="Role"><select id="role" name="role" className={inputClass}><option value="delivery">Delivery person</option><option value="admin">Admin</option></select></Field>}
      <Field name="name" label="Name" error={e.name}><input id="name" name="name" defaultValue={s?.name} className={inputClass} /></Field>
      <Field name="phone" label="Mobile (used to log in)" error={e.phone}><input id="phone" name="phone" defaultValue={s?.phone} inputMode="tel" className={inputClass} /></Field>
      <Field name="email" label="Email (can also be used to log in)" error={e.email}><input id="email" name="email" type="email" defaultValue={s?.email ?? ''} className={inputClass} /></Field>
      <Field name="password" label={s ? 'New password (leave empty to keep)' : 'Password'} error={e.password} hint="At least 8 characters. They will be asked to change it."><input id="password" name="password" type="password" autoComplete="new-password" className={inputClass} /></Field>
      {s && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={s.isActive} className="accent-chili-500" /> Active</label>}
      <FormMessage state={state} />
      <Button type="submit" variant="brand" disabled={pending}>{pending ? 'Saving…' : 'Save'}</Button>
    </form>
  );
}
