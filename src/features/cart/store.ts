'use client';
import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { unitPriceFor, type PriceTier } from '@/lib/catalog/types';

export interface CartLine {
  sku: string;
  slug: string;
  name: string;
  variantLabel: string;
  image: string;
  /** Base unit price in poisha. Bulk tiers lower it; the server re-prices every order. */
  price: number;
  tiers: PriceTier[];
  minOrder: number;
  orderStep: number;
  /** Highest quantity allowed (max order and/or stock). */
  maxQty: number;
  qty: number;
}

/** Snap a quantity to the line's min / step / max. 0 removes the line. */
export function snapQty(l: Pick<CartLine, 'minOrder' | 'orderStep' | 'maxQty'>, qty: number) {
  if (qty <= 0) return 0;
  const min = Math.max(1, l.minOrder);
  const step = Math.max(1, l.orderStep);
  if (qty < min) return 0;
  let q = min + Math.round((qty - min) / step) * step;
  if (q > l.maxQty) q = min + Math.floor((l.maxQty - min) / step) * step;
  return q < min ? 0 : q;
}

export const lineUnitPrice = (l: Pick<CartLine, 'price' | 'tiers' | 'qty'>) => unitPriceFor({ price: l.price, tiers: l.tiers ?? [] }, l.qty);
export const lineTotal = (l: CartLine) => lineUnitPrice(l) * l.qty;

interface CartState {
  lines: CartLine[];
  drawerOpen: boolean;
  add: (line: Omit<CartLine, 'qty'>, qty?: number) => void;
  setQty: (sku: string, qty: number) => void;
  /** Step up or down by the product's order step. */
  bump: (sku: string, dir: 1 | -1) => void;
  remove: (sku: string) => void;
  clear: () => void;
  openDrawer: (open: boolean) => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      drawerOpen: false,
      add: (line, qty = line.minOrder) =>
        set((s) => {
          const found = s.lines.find((l) => l.sku === line.sku);
          const q = snapQty(line, (found?.qty ?? 0) + qty);
          if (!q) return s;
          const next = { ...line, qty: q };
          return { lines: found ? s.lines.map((l) => (l.sku === line.sku ? next : l)) : [...s.lines, next] };
        }),
      setQty: (sku, qty) =>
        set((s) => ({
          lines: s.lines.flatMap((l) => {
            if (l.sku !== sku) return [l];
            const q = snapQty(l, qty);
            return q ? [{ ...l, qty: q }] : [];
          }),
        })),
      bump: (sku, dir) =>
        set((s) => ({
          lines: s.lines.flatMap((l) => {
            if (l.sku !== sku) return [l];
            const step = Math.max(1, l.orderStep);
            const q = dir > 0 ? snapQty(l, Math.min(l.maxQty, l.qty + step)) : l.qty - step < l.minOrder ? 0 : l.qty - step;
            return q ? [{ ...l, qty: q }] : [];
          }),
        })),
      remove: (sku) => set((s) => ({ lines: s.lines.filter((l) => l.sku !== sku) })),
      clear: () => set({ lines: [] }),
      openDrawer: (drawerOpen) => set({ drawerOpen }),
    }),
    {
      name: 'rb-cart-v2',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
    },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((n, l) => n + lineTotal(l), 0);

const noop = () => () => {};
/** Avoids hydration mismatch: cart is empty on the server and first client render. */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}
