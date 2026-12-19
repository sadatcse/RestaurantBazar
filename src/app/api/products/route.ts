import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { listProducts } from '@/lib/catalog/repository';
import { handle } from '@/lib/server/errors';

const query = z.object({
  category: z.string().trim().max(80).optional(),
  q: z.string().trim().max(100).optional(),
  sort: z.enum(['popular', 'price-asc', 'price-desc', 'name']).default('popular'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(24),
});

export const GET = handle(async (req: NextRequest) => {
  const params = query.parse(Object.fromEntries(req.nextUrl.searchParams));
  const page = await listProducts(params);
  return NextResponse.json(page, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } });
});
