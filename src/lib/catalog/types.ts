/** Money is stored as integer poisha (1 BDT = 100 poisha). */
export type Money = number;

export interface Category {
  slug: string;
  name: string;
  nameBn: string;
  blurb: string;
  /** Tile background, from the brand palette. */
  tone: 'yellow' | 'red' | 'brown' | 'orange' | 'green' | 'cream';
  sortOrder: number;
}

export interface Variant {
  sku: string;
  label: string;
  price: Money;
  /** Market price before discount, if discounted. */
  mrp?: Money;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  nameBn: string;
  brand: string;
  category: string;
  image: string;
  /** Short line shown on cards. */
  summary: string;
  description: string;
  details: Record<string, string>;
  variants: Variant[];
  tags: string[];
  origin: string;
  /** Minimum order quantity for B2B buyers. */
  minOrder: number;
  inStock: boolean;
  featured?: boolean;
  /** true = placeholder product added for the demo, not from the real stock list. */
  demo?: boolean;
}

export type SortKey = 'popular' | 'price-asc' | 'price-desc' | 'name';

export interface ProductQuery {
  category?: string;
  q?: string;
  sort?: SortKey;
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
