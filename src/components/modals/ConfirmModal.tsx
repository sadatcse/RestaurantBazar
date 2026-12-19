'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';

/** Centered confirmation dialog (native <dialog>). Submits a form to `action` when confirmed. */
export function ConfirmModal({ open, onClose, title, body, confirmLabel = 'Confirm', tone = 'primary', pending, form, action }: {
  open: boolean; onClose: () => void; title: string; body: ReactNode; confirmLabel?: string; tone?: 'primary' | 'danger'; pending?: boolean;
  form?: ReactNode; action: (fd: FormData) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="confirm-title" className="w-[min(92vw,420px)] rounded-2xl bg-surface p-0 text-body shadow-2xl backdrop:bg-cocoa-800/50 backdrop:backdrop-blur-sm">
      <form action={action} className="space-y-4 p-6">
        <h2 id="confirm-title" className="text-lg font-extrabold">{title}</h2>
        <div className="text-sm">{body}</div>
        {form}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={pending}>Keep</Button>
          <Button type="submit" variant={tone === 'danger' ? 'primary' : 'brand'} disabled={pending}>{pending ? 'Working…' : confirmLabel}</Button>
        </div>
      </form>
    </dialog>
  );
}
