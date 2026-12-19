'use client';
import type { Product, Variant } from '@/lib/catalog/types';
import { useCart } from './store';

export function useAddToCart() {
  const add = useCart((s) => s.add);
  return (product: Product, variant: Variant, qty = 1) =>
    add({ sku: variant.sku, slug: product.slug, name: product.name, variantLabel: variant.label, image: product.image, price: variant.price }, qty);
}
