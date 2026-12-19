import type { ComponentProps, ReactNode } from 'react';

export const inputClass =
  'h-11 w-full rounded-xl border border-line/15 bg-surface px-3 text-base text-ink placeholder:text-muted sm:text-sm focus:border-chili-500 focus:outline-none aria-[invalid=true]:border-chili-500';

/** Label + control + error, wired for screen readers. Pass the control as children with the same `name`. */
export function Field({ name, label, error, hint, children, className = '' }: { name: string; label: string; error?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1 block text-sm font-semibold text-ink">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p id={`${name}-err`} className="mt-1 text-xs font-medium text-chili-600 dark:text-chili-400">{error}</p>}
    </div>
  );
}

export const fieldAria = (name: string, error?: string) => ({ id: name, name, 'aria-invalid': !!error, 'aria-describedby': error ? `${name}-err` : undefined });

export function TextInput({ name, error, className = '', ...rest }: { name: string; error?: string } & ComponentProps<'input'>) {
  return <input {...fieldAria(name, error)} className={`${inputClass} ${className}`} {...rest} />;
}

export function FormMessage({ state }: { state?: { ok?: boolean; message?: string } }) {
  if (!state?.message) return null;
  return (
    <p role={state.ok ? 'status' : 'alert'} className={`rounded-xl p-3 text-sm ${state.ok ? 'bg-leaf-50 text-leaf-600 dark:bg-leaf-500/15' : 'bg-chili-50 text-chili-700 dark:bg-chili-500/10 dark:text-chili-400'}`}>
      {state.message}
    </p>
  );
}
