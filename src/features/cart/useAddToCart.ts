'use client';
import type { Product, Variant } from '@/lib/catalog/types';
import { useCart, type CartLine } from './store';

export function toCartLine(product: Product, variant: Variant): Omit<CartLine, 'qty'> {
  const maxOrder = product.maxOrder ?? 9999;
  return {
    sku: variant.sku, slug: product.slug, name: product.name, variantLabel: variant.label, image: product.image, price: variant.price,
    tiers: variant.tiers, minOrder: product.minOrder, orderStep: product.orderStep,
    maxQty: product.trackStock ? Math.min(maxOrder, variant.stock) : maxOrder,
  };
}

export function useAddToCart() {
  const add = useCart((s) => s.add);
  return (product: Product, variant: Variant, qty?: number) => add(toCartLine(product, variant), qty);
}
