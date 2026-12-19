import { z } from 'zod';

/** Shared by the checkout form (client) and the orders API (server). */
export const DELIVERY_SLOTS = ['morning', 'afternoon', 'evening'] as const;
export const PAYMENT_METHODS = ['cod', 'bkash', 'nagad'] as const;

export const checkoutSchema = z.object({
  restaurantName: z.string().trim().min(2, 'Enter your restaurant name').max(160),
  contactName: z.string().trim().min(2, 'Enter a contact name').max(120),
  phone: z.string().trim().regex(/^(?:\+?88)?01[3-9]\d{8}$/, 'Enter a valid Bangladeshi mobile number'),
  area: z.string().trim().min(2, 'Choose your area').max(80),
  address: z.string().trim().min(8, 'Enter the full delivery address').max(500),
  deliverySlot: z.enum(DELIVERY_SLOTS),
  paymentMethod: z.enum(PAYMENT_METHODS),
  note: z.string().trim().max(500).optional().default(''),
});

export const orderBodySchema = checkoutSchema.extend({
  items: z
    .array(z.object({ sku: z.string().trim().min(1).max(40), qty: z.number().int().min(1).max(999) }))
    .min(1, 'Your cart is empty')
    .max(100),
});

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type OrderBody = z.infer<typeof orderBodySchema>;

export const FREE_DELIVERY_FROM = 3000_00; // ৳3,000 in poisha
export const DELIVERY_FEE = 80_00;
export const deliveryFeeFor = (subtotal: number) => (subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE);
