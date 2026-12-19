'use client';
import { usePathname } from 'next/navigation';
import { cartCount, cartSubtotal, useCart, useHydrated } from '@/features/cart/store';
import { formatTk } from '@/lib/money';
import { CartIcon } from '@/components/ui/icons';

/** Side cart tab (desktop) and bottom cart bar (mobile). */
export function FloatingCart() {
  const lines = useCart((s) => s.lines);
  const open = useCart((s) => s.openDrawer);
  const hydrated = useHydrated();
  const path = usePathname();
  const count = hydrated ? cartCount(lines) : 0;
  const total = hydrated ? cartSubtotal(lines) : 0;
  if (path === '/checkout' || path === '/cart') return null;
  const label = `${count} ${count === 1 ? 'item' : 'items'}`;
  return (
    <>
      <button
        type="button"
        onClick={() => open(true)}
        className="fixed right-0 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center overflow-hidden rounded-l-2xl bg-cocoa-600 text-center shadow-xl lg:flex"
        aria-label={`Open cart, ${count} items, ${formatTk(total)}`}
      >
        <span className="flex flex-col items-center gap-1 px-3 py-3 text-primary-400">
          <CartIcon width={24} height={24} />
          <span className="text-xs font-semibold text-white">{label}</span>
        </span>
        <span className="w-full bg-primary-500 px-3 py-1.5 text-sm font-bold text-cocoa-700">{formatTk(total)}</span>
      </button>
      {count > 0 && (
        <div className="fixed inset-x-3 bottom-3 z-30 lg:hidden">
          <button type="button" onClick={() => open(true)} className="flex w-full items-center justify-between rounded-2xl bg-chili-500 px-4 py-3 text-white shadow-xl shadow-chili-500/30">
            <span className="flex items-center gap-2 text-sm font-semibold"><CartIcon /> {label} · {formatTk(total)}</span>
            <span className="text-sm font-bold">View cart →</span>
          </button>
        </div>
      )}
    </>
  );
}
