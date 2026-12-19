/** Money is stored as integer poisha (1 BDT = 100 poisha). */
export type Money = number;

export type Tone = 'yellow' | 'red' | 'brown' | 'orange' | 'green' | 'cream';

export interface Category {
  id: number;
  parentId: number | null;
  slug: string;
  name: string;
  nameBn: string;
  blurb: string;
  image: string;
  tone: Tone;
  sortOrder: number;
  isActive: boolean;
  /** Active products in this category and all its sub-categories. */
  productCount: number;
  children: Category[];
}

export interface Brand {
  id: number;
  slug: string;
  name: string;
  logo: string;
  description: string;
  isFeatured: boolean;
  isActive: boolean;
  productCount: number;
}

export interface PriceTier { minQty: number; price: Money }

export interface Variant {
  id?: number;
  sku: string;
  label: string;
  price: Money;
  /** Market price before discount, if discounted. */
  mrp?: Money;
  stock: number;
  tiers: PriceTier[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  nameBn: string;
  brand: string;
  brandSlug: string;
  category: string;
  categoryName: string;
  image: string;
  summary: string;
  description: string;
  details: Record<string, string>;
  variants: Variant[];
  tags: string[];
  origin: string;
  minOrder: number;
  orderStep: number;
  maxOrder: number | null;
  trackStock: boolean;
  /** Available to buy: active, marked in stock and (if stock is tracked) some variant has stock. */
  inStock: boolean;
  featured?: boolean;
  /** true = placeholder product added for the demo. */
  demo?: boolean;
}

export type SortKey = 'popular' | 'price-asc' | 'price-desc' | 'name' | 'newest';

export interface ProductQuery {
  category?: string;
  brand?: string;
  q?: string;
  sort?: SortKey;
  minPrice?: number; // taka
  maxPrice?: number; // taka
  inStock?: boolean;
  featured?: boolean;
  onSale?: boolean;
  page?: number;
  limit?: number;
}

export interface Page<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Unit price for a quantity, using the best bulk tier the quantity reaches. */
export function unitPriceFor(v: Pick<Variant, 'price' | 'tiers'>, qty: number): Money {
  let price = v.price;
  for (const t of v.tiers) if (qty >= t.minQty && t.price < price) price = t.price;
  return price;
}

/** Clamp a requested quantity to the product's min / step / max and the available stock. */
export function normalizeQty(p: Pick<Product, 'minOrder' | 'orderStep' | 'maxOrder' | 'trackStock'>, stock: number, qty: number) {
  const step = Math.max(1, p.orderStep);
  const min = Math.max(1, p.minOrder);
  let max = p.maxOrder ?? 9999;
  if (p.trackStock) max = Math.min(max, stock);
  let q = Math.max(min, Math.round(qty));
  q = min + Math.ceil((q - min) / step) * step;
  if (q > max) q = min + Math.floor((max - min) / step) * step;
  return q < min ? 0 : q;
}
