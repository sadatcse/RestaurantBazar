const fmt = new Intl.NumberFormat('en-BD', { maximumFractionDigits: 0 });

/** Formats integer poisha as Bangladeshi Taka, e.g. 98000 → "৳980". */
export const formatTk = (poisha: number) => `৳${fmt.format(Math.round(poisha / 100))}`;

export const discountPct = (price: number, mrp?: number) => (mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);

/** "+880 1700-000000" → "tel:+8801700000000" */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
