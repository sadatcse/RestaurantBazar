'use client';
import { useState } from 'react';
import type { Product } from '@/lib/catalog/types';
import { discountPct, formatTk } from '@/lib/money';
import { useAddToCart } from '@/features/cart/useAddToCart';
import { useCart } from '@/features/cart/store';
import { Button } from '@/components/ui/Button';
import { CartIcon, CheckIcon } from '@/components/ui/icons';
import { QtyStepper } from './QtyStepper';

export function BuyBox({ product }: { product: Product }) {
  const [sku, setSku] = useState(product.variants[0].sku);
  const [qty, setQty] = useState(product.minOrder);
  const [added, setAdded] = useState(false);
  const addToCart = useAddToCart();
  const openDrawer = useCart((s) => s.openDrawer);
  const variant = product.variants.find((v) => v.sku === sku) ?? product.variants[0];
  const off = discountPct(variant.price, variant.mrp);

  return (
    <div className="space-y-5">
      <div className="flex items-end gap-3">
        <p className="text-3xl font-extrabold text-ink">{formatTk(variant.price)}</p>
        {off > 0 && (
          <>
            <p className="pb-1 text-muted line-through">{formatTk(variant.mrp!)}</p>
            <span className="mb-1 rounded-lg bg-chili-500 px-2 py-0.5 text-xs font-bold text-white">{off}% OFF</span>
          </>
        )}
      </div>

      {product.variants.length > 1 && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-ink">Pack size / option</legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <label key={v.sku} className={`cursor-pointer rounded-xl border-2 px-3 py-2 text-sm transition ${v.sku === sku ? 'border-chili-500 bg-chili-50 font-semibold text-chili-700 dark:bg-chili-500/10 dark:text-chili-400' : 'border-line/15 hover:border-chili-400'}`}>
                <input type="radio" name="variant" value={v.sku} checked={v.sku === sku} onChange={() => setSku(v.sku)} className="sr-only" />
                {v.label} <span className="ml-1 text-muted">{formatTk(v.price)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {product.variants.length === 1 && <p className="text-sm text-muted">Pack: <b className="text-ink">{variant.label}</b></p>}

      <div className="flex flex-wrap items-center gap-3">
        <QtyStepper qty={qty} onChange={(q) => setQty(Math.max(product.minOrder, Math.min(999, q)))} label={product.name} size="lg" />
        <Button
          variant="brand"
          size="lg"
          className="min-w-48 flex-1 sm:flex-none"
          disabled={!product.inStock}
          onClick={() => { addToCart(product, variant, qty); setAdded(true); openDrawer(true); setTimeout(() => setAdded(false), 2000); }}
        >
          {added ? <><CheckIcon /> Added</> : <><CartIcon /> {product.inStock ? `Add to cart · ${formatTk(variant.price * qty)}` : 'Out of stock'}</>}
        </Button>
      </div>
      {product.minOrder > 1 && <p className="text-xs text-muted">Minimum order: {product.minOrder} units</p>}
    </div>
  );
}
