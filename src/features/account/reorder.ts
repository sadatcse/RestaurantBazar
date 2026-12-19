import type { Product, Variant } from '@/lib/catalog/types';
import type { CartLine } from '@/features/cart/store';

/** Builds cart lines on the server for the "Reorder" button (no client hooks). */
export function toCartLineServer(product: Product, variant: Variant, qty: number): CartLine {
  const maxOrder = product.maxOrder ?? 9999;
  return {
    sku: variant.sku, slug: product.slug, name: product.name, variantLabel: variant.label, image: product.image, price: variant.price,
    tiers: variant.tiers, minOrder: product.minOrder, orderStep: product.orderStep,
    maxQty: product.trackStock ? Math.min(maxOrder, variant.stock) : maxOrder, qty,
  };
}
