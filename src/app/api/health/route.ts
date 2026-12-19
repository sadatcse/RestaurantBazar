import { NextResponse } from 'next/server';
import { getPool } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

/** Readiness: 200 when the app (and the database, if configured) answers. */
export async function GET() {
  const pool = getPool();
  if (!pool) return NextResponse.json({ status: 'ok', database: 'demo-data' });
  try {
    await Promise.race([pool.query('SELECT 1'), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 1500))]);
    return NextResponse.json({ status: 'ok', database: 'connected' });
  } catch {
    return NextResponse.json({ status: 'down', database: 'unreachable' }, { status: 503 });
  }
}
