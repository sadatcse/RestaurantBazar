'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { CloseIcon } from '@/components/ui/icons';

/**
 * Side sheet built on the native <dialog> (focus trap, Esc to close, inert background,
 * focus returns to the trigger). Used for the cart and the mobile menu.
 */
export function Drawer({ open, onClose, title, side = 'right', children, footer }: {
  open: boolean; onClose: () => void; title: string; side?: 'left' | 'right'; children: ReactNode; footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { d.showModal(); document.body.style.overflow = 'hidden'; }
    if (!open && d.open) d.close();
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="drawer-title"
      onClose={() => { document.body.style.overflow = ''; onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className={`m-0 h-dvh max-h-none w-full max-w-md bg-surface p-0 text-body shadow-2xl backdrop:bg-cocoa-800/50 backdrop:backdrop-blur-sm ${side === 'right' ? 'ml-auto' : 'mr-auto'}`}
    >
      <div className="flex h-full flex-col">
        <header className="flex h-16 items-center justify-between border-b border-line/10 px-4">
          <h2 id="drawer-title" className="text-lg font-extrabold">{title}</h2>
          <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-xl hover:bg-surface-2" aria-label="Close">
            <CloseIcon />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto">{children}</div>
        {footer && <footer className="border-t border-line/10 p-4">{footer}</footer>}
      </div>
    </dialog>
  );
}
