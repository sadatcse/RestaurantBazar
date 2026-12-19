import { readFile } from 'node:fs/promises';
import { resolveMedia } from '@/lib/server/uploads';

const TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const file = resolveMedia((await params).path);
  if (!file) return new Response('Not found', { status: 404 });
  try {
    const buf = await readFile(file);
    return new Response(new Uint8Array(buf), {
      headers: { 'Content-Type': TYPES[file.split('.').pop()!], 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
