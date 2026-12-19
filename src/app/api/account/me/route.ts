import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

/** Profile of the signed-in user (used to prefill checkout). */
export async function GET() {
  const u = await getCurrentUser();
  const headers = { 'Cache-Control': 'private, no-store' };
  if (!u) return NextResponse.json({ data: null }, { headers });
  return NextResponse.json({ data: { name: u.name, restaurantName: u.restaurantName, phone: u.phone, area: u.area, address: u.address, role: u.role } }, { headers });
}
