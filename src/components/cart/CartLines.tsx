'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useCart, type CartLine } from '@/features/cart/store';
import { formatTk } from '@/lib/money';
import { TrashIcon } from '@/components/ui/icons';
import { QtyStepper } from '@/components/product/QtyStepper';

export function CartLines({ lines, onNavigate }: { lines: CartLine[]; onNavigate?: () => void }) {
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  return (
    <ul className="divide-y divide-line/10">
      {lines.map((l) => (
        <li key={l.sku} className="flex gap-3 p-4">
          <Link href={`/product/${l.slug}`} onClick={onNavigate} className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-surface-2">
            <Image src={l.image} alt="" fill sizes="80px" className="object-cover" unoptimized={l.image.endsWith('.svg')} />
          </Link>
          <div className="min-w-0 flex-1">
            <Link href={`/product/${l.slug}`} onClick={onNavigate} className="line-clamp-2 text-sm font-semibold text-ink hover:underline">{l.name}</Link>
            <p className="text-xs text-muted">{l.variantLabel} · {formatTk(l.price)}</p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <QtyStepper qty={l.qty} onChange={(q) => setQty(l.sku, q)} label={l.name} />
              <span className="text-sm font-bold text-ink">{formatTk(l.price * l.qty)}</span>
            </div>
          </div>
          <button type="button" onClick={() => remove(l.sku)} className="self-start rounded-lg p-1.5 text-muted hover:bg-chili-50 hover:text-chili-600 dark:hover:bg-chili-500/10" aria-label={`Remove ${l.name}`}>
            <TrashIcon width={18} height={18} />
          </button>
        </li>
      ))}
    </ul>
  );
}
