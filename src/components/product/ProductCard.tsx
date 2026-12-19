'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import type { Product } from '@/lib/catalog/types';
import { discountPct, formatTk } from '@/lib/money';
import { unoptimized } from '@/lib/img';
import { useCart, useHydrated } from '@/features/cart/store';
import { useAddToCart } from '@/features/cart/useAddToCart';
import { QtyStepper } from './QtyStepper';

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const [sku, setSku] = useState(product.variants[0]?.sku);
  const variant = product.variants.find((v) => v.sku === sku) ?? product.variants[0];
  const hydrated = useHydrated();
  const line = useCart((s) => s.lines.find((l) => l.sku === variant?.sku));
  const bump = useCart((s) => s.bump);
  const addToCart = useAddToCart();
  if (!variant) return null;
  const off = discountPct(variant.price, variant.mrp);
  const href = `/product/${product.slug}`;
  const available = product.inStock && (!product.trackStock || variant.stock >= product.minOrder);
  const low = product.trackStock && available && variant.stock <= 10;
  const bulkFrom = variant.tiers[0];

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-line/10 bg-surface p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="absolute left-2 top-2 z-10 flex flex-col items-start gap-1">
        {off > 0 && <span className="rounded-lg bg-chili-500 px-2 py-0.5 text-[11px] font-bold text-white">{off}% OFF</span>}
        {bulkFrom && <span className="rounded-lg bg-leaf-500 px-2 py-0.5 text-[11px] font-bold text-white">Bulk deal</span>}
      </div>
      <Link href={href} className="relative block aspect-square overflow-hidden rounded-xl bg-surface-2" tabIndex={-1} aria-hidden>
        <Image src={product.image} alt="" fill sizes="(min-width:1280px) 200px, (min-width:640px) 30vw, 45vw"
          className={`object-cover transition duration-300 group-hover:scale-105 ${available ? '' : 'opacity-50 grayscale'}`} priority={priority} unoptimized={unoptimized(product.image)} />
        {!available && <span className="absolute inset-x-2 bottom-2 rounded-lg bg-cocoa-700/90 py-1 text-center text-xs font-bold text-white">Out of stock</span>}
      </Link>
      <div className="mt-3 flex flex-1 flex-col">
        <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
          <span className="truncate">{product.brand}</span>
          {product.demo && <span className="rounded bg-cocoa-600 px-1.5 text-[10px] text-primary-400">DEMO</span>}
        </p>
        <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-ink">
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{product.name}</Link>
        </h3>
        <p className="line-clamp-1 font-bn text-xs text-muted" lang="bn">{product.nameBn}</p>

        {product.variants.length > 1 ? (
          <label className="relative z-10 mt-2 block">
            <span className="sr-only">Choose pack size</span>
            <select value={variant.sku} onChange={(e) => setSku(e.target.value)} className="w-full rounded-lg border border-line/15 bg-surface px-2 py-1.5 text-xs text-body">
              {product.variants.map((v) => (<option key={v.sku} value={v.sku}>{v.label}</option>))}
            </select>
          </label>
        ) : (
          <p className="mt-2 text-xs text-muted">{variant.label}</p>
        )}
        {(low || bulkFrom || product.minOrder > 1) && (
          <p className="mt-1 text-[11px] font-medium">
            {low ? <span className="text-chili-600 dark:text-chili-400">Only {variant.stock} left</span>
              : bulkFrom ? <span className="text-leaf-600">{formatTk(bulkFrom.price)} each from {bulkFrom.minQty}</span>
              : <span className="text-muted">Min. order {product.minOrder}</span>}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="leading-tight">
            <p className="text-base font-extrabold text-ink">{formatTk(variant.price)}</p>
            {variant.mrp && variant.mrp > variant.price && <p className="text-xs text-muted line-through">{formatTk(variant.mrp)}</p>}
          </div>
          <div className="relative z-10">
            {hydrated && line ? (
              <QtyStepper qty={line.qty} onStep={(d) => bump(variant.sku, d)} canIncrease={line.qty + line.orderStep <= line.maxQty} label={product.name} />
            ) : (
              <button type="button" onClick={() => addToCart(product, variant)} disabled={!available}
                className="h-9 rounded-xl border-2 border-chili-500 px-4 text-sm font-bold text-chili-600 transition hover:bg-chili-500 hover:text-white disabled:border-line/20 disabled:text-muted disabled:hover:bg-transparent dark:text-chili-400"
                aria-label={`Add ${product.name}, ${variant.label} to cart`}>
                {available ? 'ADD' : 'Sold out'}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
