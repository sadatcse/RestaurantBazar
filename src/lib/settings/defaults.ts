/** Store settings shape and defaults. Secrets (marked enc) are stored encrypted and never sent to the browser. */
export interface StoreSettings {
  store: { name: string; tagline: string; phone: string; email: string; address: string; hours: string; facebook: string };
  delivery: { freeDeliveryFrom: number; minOrder: number; sameDayCutoff: string; note: string };
  chat: { whatsappEnabled: boolean; whatsappNumber: string; whatsappMessage: string; messengerUrl: string };
  seo: { title: string; description: string; keywords: string };
  payments: {
    cod: { enabled: boolean; label: string };
    credit: { enabled: boolean; label: string };
    bank: { enabled: boolean; label: string; details: string };
    bkash: { enabled: boolean; mode: 'sandbox' | 'live'; appKey: string; username: string; appSecret: string; password: string };
    nagad: { enabled: boolean; mode: 'sandbox' | 'live'; merchantId: string; merchantNumber: string; pgPublicKey: string; merchantPrivateKey: string };
    sslcommerz: { enabled: boolean; mode: 'sandbox' | 'live'; storeId: string; storePassword: string };
  };
}

export const SECRET_FIELDS: Record<string, string[]> = {
  bkash: ['appSecret', 'password'],
  nagad: ['merchantPrivateKey'],
  sslcommerz: ['storePassword'],
};

export const DEFAULT_SETTINGS: StoreSettings = {
  store: {
    name: 'RestaurantBazar.com',
    tagline: 'B2B food supply for Dhaka restaurants',
    phone: '+880 1700-000000',
    email: 'hello@restaurantbazar.com',
    address: 'Mohammadpur, Dhaka 1207, Bangladesh',
    hours: 'Sat–Thu, 8 AM – 10 PM',
    facebook: '',
  },
  delivery: { freeDeliveryFrom: 3000_00, minOrder: 500_00, sameDayCutoff: '12:00', note: 'Order before 12 PM for same-day delivery; later orders arrive next morning.' },
  chat: { whatsappEnabled: true, whatsappNumber: '8801700000000', whatsappMessage: 'Hello RestaurantBazar, I need help with an order.', messengerUrl: '' },
  seo: {
    title: 'RestaurantBazar.com — Wholesale Food Supply for Dhaka Restaurants',
    description: 'Order sauces, cheese, oil, rice, spices, frozen food and packaging for your restaurant at wholesale prices. Bulk discounts and fast delivery across Dhaka.',
    keywords: 'restaurant supply dhaka, wholesale food bangladesh, horeca supplier, bulk sauce, mozzarella cheese dhaka, restaurant packaging',
  },
  payments: {
    cod: { enabled: true, label: 'Cash / bKash / Nagad on delivery' },
    credit: { enabled: true, label: 'Pay later (approved business accounts)' },
    bank: { enabled: false, label: 'Bank transfer', details: '' },
    bkash: { enabled: false, mode: 'sandbox', appKey: '', username: '', appSecret: '', password: '' },
    nagad: { enabled: false, mode: 'sandbox', merchantId: '', merchantNumber: '', pgPublicKey: '', merchantPrivateKey: '' },
    sslcommerz: { enabled: false, mode: 'sandbox', storeId: '', storePassword: '' },
  },
};

export type PaymentMethod = 'cod' | 'credit' | 'bank' | 'bkash' | 'nagad' | 'sslcommerz';
export const PAYMENT_METHODS: PaymentMethod[] = ['cod', 'credit', 'bank', 'bkash', 'nagad', 'sslcommerz'];
export const ONLINE_METHODS: PaymentMethod[] = ['bkash', 'nagad', 'sslcommerz'];

export const PAYMENT_LABEL: Record<string, string> = {
  cod: 'Cash on delivery',
  credit: 'Pay later (credit)',
  bank: 'Bank transfer',
  bkash: 'bKash (online)',
  nagad: 'Nagad (online)',
  sslcommerz: 'Card / mobile banking (SSLCommerz)',
};

/** Settings that are safe to send to any visitor. */
export interface PublicSettings {
  store: StoreSettings['store'];
  delivery: StoreSettings['delivery'];
  chat: StoreSettings['chat'];
  seo: StoreSettings['seo'];
  paymentMethods: { id: PaymentMethod; label: string; details?: string }[];
}
