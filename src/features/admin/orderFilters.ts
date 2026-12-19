import type { OrderFilters } from '@/lib/server/orders';

export type SP = Record<string, string | string[] | undefined>;
const one = (sp: SP, k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : sp[k]) || undefined;

export function parseOrderFilters(sp: SP): OrderFilters {
  const assigned = one(sp, 'assigned');
  const sort = one(sp, 'sort');
  return {
    status: one(sp, 'status'), q: one(sp, 'q')?.slice(0, 80), from: one(sp, 'from'), to: one(sp, 'to'), area: one(sp, 'area'),
    paymentMethod: one(sp, 'pm'), paymentStatus: one(sp, 'ps'), category: one(sp, 'category'),
    assignedTo: assigned === 'none' ? 'none' : assigned ? Number(assigned) || undefined : undefined,
    minTotal: Number(one(sp, 'min')) || undefined, maxTotal: Number(one(sp, 'max')) || undefined,
    sort: (['newest', 'oldest', 'total-desc', 'total-asc'] as const).find((s) => s === sort) ?? 'newest',
    page: Number(one(sp, 'page')) || 1,
  };
}

export const filterKeys = ['status', 'q', 'from', 'to', 'area', 'pm', 'ps', 'category', 'assigned', 'min', 'max', 'sort'] as const;
