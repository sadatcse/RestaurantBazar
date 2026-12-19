import 'server-only';

/**
 * Small fixed-window limiter kept in memory. Fine for a single Node server (Hostinger);
 * move to Redis if the app ever runs on more than one instance.
 */
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (hits.size > 10_000) for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
  const cur = hits.get(key);
  if (!cur || cur.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  cur.count += 1;
  return { ok: cur.count <= limit, retryAfter: Math.ceil((cur.resetAt - now) / 1000) };
}

export function resetRateLimit(key: string) {
  hits.delete(key);
}
