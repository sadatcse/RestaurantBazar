'use client';
import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface CartLine {
  sku: string;
  slug: string;
  name: string;
  variantLabel: string;
  image: string;
  /** Display price in poisha. The server re-prices every order. */
  price: number;
  qty: number;
}

interface CartState {
  lines: CartLine[];
  drawerOpen: boolean;
  add: (line: Omit<CartLine, 'qty'>, qty?: number) => void;
  setQty: (sku: string, qty: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
  openDrawer: (open: boolean) => void;
}

const MAX_QTY = 999;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      drawerOpen: false,
      add: (line, qty = 1) =>
        set((s) => {
          const found = s.lines.find((l) => l.sku === line.sku);
          const lines = found
            ? s.lines.map((l) => (l.sku === line.sku ? { ...l, ...line, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
            : [...s.lines, { ...line, qty: Math.min(MAX_QTY, qty) }];
          return { lines };
        }),
      setQty: (sku, qty) =>
        set((s) => ({
          lines: qty <= 0 ? s.lines.filter((l) => l.sku !== sku) : s.lines.map((l) => (l.sku === sku ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
        })),
      remove: (sku) => set((s) => ({ lines: s.lines.filter((l) => l.sku !== sku) })),
      clear: () => set({ lines: [] }),
      openDrawer: (drawerOpen) => set({ drawerOpen }),
    }),
    {
      name: 'rb-cart-v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
    },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty * l.price, 0);

/** Avoids hydration mismatch: cart is empty on the server and first client render. */
const noop = () => () => {};
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}
