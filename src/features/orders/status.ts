export const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'out_for_delivery', 'delivered', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Packing',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const STATUS_TONE: Record<OrderStatus, string> = {
  pending: 'bg-primary-100 text-cocoa-700 dark:bg-primary-500/15 dark:text-primary-300',
  confirmed: 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300',
  processing: 'bg-[#FFEBD1] text-tangerine-600 dark:bg-tangerine-500/15 dark:text-tangerine-400',
  out_for_delivery: 'bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300',
  delivered: 'bg-leaf-50 text-leaf-600 dark:bg-leaf-500/15 dark:text-leaf-500',
  cancelled: 'bg-chili-50 text-chili-700 dark:bg-chili-500/15 dark:text-chili-400',
};

/** Which statuses an admin can move an order to from its current status. */
export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'out_for_delivery', 'cancelled'],
  processing: ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

/** Customer progress steps (cancelled is shown separately). */
export const PROGRESS: OrderStatus[] = ['pending', 'confirmed', 'processing', 'out_for_delivery', 'delivered'];

export const isStatus = (s: unknown): s is OrderStatus => typeof s === 'string' && (ORDER_STATUSES as readonly string[]).includes(s);

export const PAYMENT_LABEL: Record<string, string> = { cod: 'Cash on delivery', bkash: 'bKash on delivery', nagad: 'Nagad on delivery' };
export const SLOT_LABEL: Record<string, string> = { morning: 'Morning (8–11 AM)', afternoon: 'Afternoon (12–4 PM)', evening: 'Evening (5–9 PM)' };
