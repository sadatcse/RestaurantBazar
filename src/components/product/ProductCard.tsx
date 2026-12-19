'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import type { Product } from '@/lib/catalog/types';
import { discountPct, formatTk } from '@/lib/money';
import { useCart, useHydrated } from '@/features/cart/store';
import { useAddToCart } from '@/features/cart/useAddToCart';
import { QtyStepper } from './QtyStepper';

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const [sku, setSku] = useState(product.variants[0]?.sku);
  const variant = product.variants.find((v) => v.sku === sku) ?? product.variants[0];
  const hydrated = useHydrated();
  const line = useCart((s) => s.lines.find((l) => l.sku === variant?.sku));
  const setQty = useCart((s) => s.setQty);
  const addToCart = useAddToCart();
  if (!variant) return null;
  const off = discountPct(variant.price, variant.mrp);
  const href = `/product/${product.slug}`;

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-line/10 bg-surface p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      {off > 0 && (
        <span className="absolute left-2 top-2 z-10 rounded-lg bg-chili-500 px-2 py-0.5 text-[11px] font-bold text-white">{off}% OFF</span>
      )}
      <Link href={href} className="relative block aspect-square overflow-hidden rounded-xl bg-surface-2" tabIndex={-1} aria-hidden>
        <Image
          src={product.image}
          alt=""
          fill
          sizes="(min-width:1280px) 200px, (min-width:640px) 30vw, 45vw"
          className="object-cover transition duration-300 group-hover:scale-105"
          priority={priority}
          unoptimized={product.image.endsWith('.svg')}
        />
      </Link>
      <div className="mt-3 flex flex-1 flex-col">
        <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
          {product.brand}
          {product.demo && <span className="rounded bg-cocoa-600 px-1.5 text-[10px] text-primary-400">DEMO</span>}
        </p>
        <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-ink">
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{product.name}</Link>
        </h3>
        <p className="line-clamp-1 font-bn text-xs text-muted" lang="bn">{product.nameBn}</p>

        {product.variants.length > 1 ? (
          <label className="relative z-10 mt-2 block">
            <span className="sr-only">Choose pack size</span>
            <select
              value={variant.sku}
              onChange={(e) => setSku(e.target.value)}
              className="w-full rounded-lg border border-line/15 bg-surface px-2 py-1.5 text-xs text-body"
            >
              {product.variants.map((v) => (
                <option key={v.sku} value={v.sku}>{v.label}</option>
              ))}
            </select>
          </label>
        ) : (
          <p className="mt-2 text-xs text-muted">{variant.label}</p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="leading-tight">
            <p className="text-base font-extrabold text-ink">{formatTk(variant.price)}</p>
            {variant.mrp && variant.mrp > variant.price && <p className="text-xs text-muted line-through">{formatTk(variant.mrp)}</p>}
          </div>
          <div className="relative z-10">
            {hydrated && line ? (
              <QtyStepper qty={line.qty} onChange={(q) => setQty(variant.sku, q)} label={product.name} />
            ) : (
              <button
                type="button"
                onClick={() => addToCart(product, variant, product.minOrder)}
                disabled={!product.inStock}
                className="h-9 rounded-xl border-2 border-chili-500 px-4 text-sm font-bold text-chili-600 transition hover:bg-chili-500 hover:text-white disabled:opacity-40 dark:text-chili-400"
                aria-label={`Add ${product.name}, ${variant.label} to cart`}
              >
                {product.inStock ? 'ADD' : 'Sold out'}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
