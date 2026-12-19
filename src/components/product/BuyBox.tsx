'use client';
import { useState } from 'react';
import { unitPriceFor, type Product } from '@/lib/catalog/types';
import { discountPct, formatTk } from '@/lib/money';
import { useAddToCart } from '@/features/cart/useAddToCart';
import { snapQty, useCart } from '@/features/cart/store';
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
  const step = Math.max(1, product.orderStep);
  const maxQty = Math.min(product.maxOrder ?? 9999, product.trackStock ? variant.stock : 9999);
  const limits = { minOrder: product.minOrder, orderStep: step, maxQty };
  const available = product.inStock && maxQty >= product.minOrder;
  const unit = unitPriceFor(variant, qty);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <p className="text-3xl font-extrabold text-ink">{formatTk(variant.price)}</p>
        {off > 0 && (<><p className="pb-1 text-muted line-through">{formatTk(variant.mrp!)}</p><span className="mb-1 rounded-lg bg-chili-500 px-2 py-0.5 text-xs font-bold text-white">{off}% OFF</span></>)}
        <span className={`mb-1 rounded-lg px-2 py-0.5 text-xs font-bold ${available ? 'bg-leaf-50 text-leaf-600 dark:bg-leaf-500/15' : 'bg-chili-50 text-chili-700 dark:bg-chili-500/15 dark:text-chili-400'}`}>
          {!available ? 'Out of stock' : product.trackStock && variant.stock <= 10 ? `Only ${variant.stock} left` : 'In stock'}
        </span>
      </div>

      {product.variants.length > 1 && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-ink">Pack size / option</legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <label key={v.sku} className={`cursor-pointer rounded-xl border-2 px-3 py-2 text-sm transition ${v.sku === sku ? 'border-chili-500 bg-chili-50 font-semibold text-chili-700 dark:bg-chili-500/10 dark:text-chili-400' : 'border-line/15 hover:border-chili-400'}`}>
                <input type="radio" name="variant" value={v.sku} checked={v.sku === sku} onChange={() => { setSku(v.sku); setQty(product.minOrder); }} className="sr-only" />
                {v.label} <span className="ml-1 text-muted">{formatTk(v.price)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {product.variants.length === 1 && <p className="text-sm text-muted">Pack: <b className="text-ink">{variant.label}</b></p>}

      {variant.tiers.length > 0 && (
        <div className="rounded-2xl border border-leaf-500/30 bg-leaf-50 p-4 dark:bg-leaf-500/10">
          <p className="text-sm font-bold text-leaf-600">Bulk prices</p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-3">
            <li className={`rounded-xl bg-surface p-2 text-center text-xs ${unit === variant.price ? 'ring-2 ring-leaf-500' : ''}`}><b className="block text-sm text-ink">{formatTk(variant.price)}</b>1–{(variant.tiers[0].minQty - 1)} pcs</li>
            {variant.tiers.map((t, i) => (
              <li key={t.minQty} className={`rounded-xl bg-surface p-2 text-center text-xs ${unit === t.price ? 'ring-2 ring-leaf-500' : ''}`}>
                <b className="block text-sm text-ink">{formatTk(t.price)}</b>{t.minQty}{variant.tiers[i + 1] ? `–${variant.tiers[i + 1].minQty - 1}` : '+'} pcs
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <QtyStepper qty={qty} onStep={(d) => setQty((q) => (d > 0 ? snapQty(limits, Math.min(maxQty, q + step)) || q : Math.max(product.minOrder, q - step)))} canIncrease={qty + step <= maxQty} label={product.name} size="lg" />
        <Button variant="brand" size="lg" className="min-w-48 flex-1 sm:flex-none" disabled={!available}
          onClick={() => { addToCart(product, variant, qty); setAdded(true); openDrawer(true); setTimeout(() => setAdded(false), 2000); }}>
          {added ? <><CheckIcon /> Added</> : <><CartIcon /> {available ? `Add to cart · ${formatTk(unit * qty)}` : 'Out of stock'}</>}
        </Button>
      </div>
      <p className="text-xs text-muted">
        {[product.minOrder > 1 && `Minimum order: ${product.minOrder}`, step > 1 && `Sold in multiples of ${step}`, product.maxOrder && `Maximum ${product.maxOrder} per order`].filter(Boolean).join(' · ')}
      </p>
    </div>
  );
}
