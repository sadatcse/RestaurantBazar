'use client';
import { cartSubtotal, useCart, useHydrated } from '@/features/cart/store';
import { formatTk } from '@/lib/money';
import { ButtonLink } from '@/components/ui/Button';
import { CartIcon } from '@/components/ui/icons';
import { Drawer } from '@/components/modals/Drawer';
import { CartLines } from './CartLines';

export function CartDrawer({ freeFrom }: { freeFrom: number }) {
  const open = useCart((s) => s.drawerOpen);
  const setOpen = useCart((s) => s.openDrawer);
  const lines = useCart((s) => s.lines);
  const hydrated = useHydrated();
  if (!hydrated) return null;
  const subtotal = cartSubtotal(lines);
  const toFree = freeFrom - subtotal;
  const close = () => setOpen(false);

  return (
    <Drawer
      open={open}
      onClose={close}
      title={`My Cart (${lines.length})`}
      footer={lines.length > 0 && (
        <div className="space-y-3">
          <p className={`rounded-xl px-3 py-2 text-xs font-medium ${toFree > 0 ? 'bg-primary-100 text-cocoa-700 dark:bg-primary-500/15 dark:text-primary-300' : 'bg-leaf-50 text-leaf-600 dark:bg-leaf-500/15'}`}>
            {toFree > 0 ? `Add ${formatTk(toFree)} more for free delivery` : 'You get free delivery on this order'}
          </p>
          <div className="flex justify-between text-sm"><span>Subtotal</span><span className="font-semibold text-ink">{formatTk(subtotal)}</span></div>
          <p className="text-xs text-muted">Delivery fee depends on your area and is shown at checkout.</p>
          <ButtonLink href="/checkout" onClick={close} variant="brand" size="lg" className="w-full">
            Checkout · {formatTk(subtotal)}
          </ButtonLink>
          <ButtonLink href="/cart" onClick={close} variant="ghost" size="sm" className="w-full">View full cart</ButtonLink>
        </div>
      )}
    >
      {lines.length ? (
        <CartLines lines={lines} onNavigate={close} />
      ) : (
        <div className="grid place-items-center gap-3 px-6 py-20 text-center">
          <span className="grid size-16 place-items-center rounded-2xl bg-primary-100 text-chili-500 dark:bg-primary-500/15"><CartIcon width={30} height={30} /></span>
          <p className="font-semibold text-ink">Your cart is empty</p>
          <p className="text-sm text-muted">Add sauces, cheese, oil and more for your kitchen.</p>
          <ButtonLink href="/products" onClick={close} variant="primary">Start shopping</ButtonLink>
        </div>
      )}
    </Drawer>
  );
}
