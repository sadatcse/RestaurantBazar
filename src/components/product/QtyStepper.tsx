'use client';
import { MinusIcon, PlusIcon } from '@/components/ui/icons';

export function QtyStepper({ qty, onChange, label, size = 'sm' }: { qty: number; onChange: (q: number) => void; label: string; size?: 'sm' | 'lg' }) {
  const h = size === 'lg' ? 'h-12' : 'h-9';
  return (
    <div className={`inline-flex ${h} items-center overflow-hidden rounded-xl bg-chili-500 text-white`} role="group" aria-label={`Quantity for ${label}`}>
      <button type="button" className={`grid ${h} w-9 place-items-center hover:bg-chili-600`} onClick={() => onChange(qty - 1)} aria-label="Decrease quantity">
        <MinusIcon width={16} height={16} />
      </button>
      <span className="min-w-8 text-center text-sm font-bold tabular-nums" aria-live="polite">{qty}</span>
      <button type="button" className={`grid ${h} w-9 place-items-center hover:bg-chili-600`} onClick={() => onChange(qty + 1)} aria-label="Increase quantity">
        <PlusIcon width={16} height={16} />
      </button>
    </div>
  );
}
