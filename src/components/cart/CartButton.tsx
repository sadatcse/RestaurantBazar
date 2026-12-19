'use client';
import { cartCount, cartSubtotal, useCart, useHydrated } from '@/features/cart/store';
import { formatTk } from '@/lib/money';
import { CartIcon } from '@/components/ui/icons';

export function CartButton() {
  const lines = useCart((s) => s.lines);
  const open = useCart((s) => s.openDrawer);
  const hydrated = useHydrated();
  const count = hydrated ? cartCount(lines) : 0;
  return (
    <button
      type="button"
      onClick={() => open(true)}
      className="relative inline-flex h-11 items-center gap-2 rounded-xl bg-chili-500 px-3 font-semibold text-white shadow-sm transition hover:bg-chili-600 sm:px-4"
      aria-label={`Open cart, ${count} items`}
    >
      <CartIcon />
      <span className="hidden text-sm sm:inline">{count ? formatTk(cartSubtotal(lines)) : 'My Cart'}</span>
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-primary-500 px-1 text-[11px] font-bold text-cocoa-700">{count}</span>
      )}
    </button>
  );
}
