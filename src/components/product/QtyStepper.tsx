'use client';
import { MinusIcon, PlusIcon } from '@/components/ui/icons';

export function QtyStepper({ qty, onChange, onStep, label, size = 'sm', canIncrease = true }: { qty: number; onChange?: (q: number) => void; onStep?: (dir: 1 | -1) => void; label: string; size?: 'sm' | 'lg'; canIncrease?: boolean }) {
  const step = (d: 1 | -1) => (onStep ? onStep(d) : onChange?.(qty + d));
  const h = size === 'lg' ? 'h-12' : 'h-9';
  return (
    <div className={`inline-flex ${h} items-center overflow-hidden rounded-xl bg-chili-500 text-white`} role="group" aria-label={`Quantity for ${label}`}>
      <button type="button" className={`grid ${h} w-9 place-items-center hover:bg-chili-600`} onClick={() => step(-1)} aria-label="Decrease quantity">
        <MinusIcon width={16} height={16} />
      </button>
      <span className="min-w-8 text-center text-sm font-bold tabular-nums" aria-live="polite">{qty}</span>
      <button type="button" className={`grid ${h} w-9 place-items-center hover:bg-chili-600 disabled:opacity-40`} onClick={() => step(1)} disabled={!canIncrease} aria-label="Increase quantity">
        <PlusIcon width={16} height={16} />
      </button>
    </div>
  );
}
