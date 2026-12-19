import 'server-only';
import { revalidatePath, revalidateTag } from 'next/cache';
import { CATALOG_TAG } from '@/lib/catalog/repository';
import { SETTINGS_TAG } from '@/lib/server/settings';

export type ActionState = { ok?: boolean; message?: string; errors?: Record<string, string> } | undefined;

/** Clear storefront caches after the catalog changed. */
export function catalogChanged() {
  revalidateTag(CATALOG_TAG, { expire: 0 });
  revalidatePath('/', 'layout');
}
export function settingsChanged() {
  revalidateTag(SETTINGS_TAG, { expire: 0 });
  revalidatePath('/', 'layout');
}

/** Taka text input → poisha integer (null when empty). */
export function tkToPoisha(v: FormDataEntryValue | null): number | null {
  const s = String(v ?? '').trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN;
}

export const str = (f: FormData, k: string, max = 255) => String(f.get(k) ?? '').trim().slice(0, max);
export const bool = (f: FormData, k: string) => f.get(k) === 'on' || f.get(k) === '1' || f.get(k) === 'true';
export const int = (f: FormData, k: string, def = 0) => { const n = Math.floor(Number(f.get(k))); return Number.isFinite(n) ? n : def; };
