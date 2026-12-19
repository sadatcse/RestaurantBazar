import 'server-only';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

/** Uploaded images live outside /public (files added after build are not served from there). Served by /media/[...path]. */
export const UPLOAD_ROOT = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), 'uploads'));
const MAX_BYTES = 3 * 1024 * 1024;
const FOLDERS = ['products', 'categories', 'brands'] as const;
export type UploadFolder = (typeof FOLDERS)[number];

function sniff(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp';
  return null;
}

export class UploadError extends Error {}

/** Saves an uploaded image (JPG/PNG/WebP up to 3 MB, checked by content) and returns its public URL, or null if no file. */
export async function saveImage(file: FormDataEntryValue | null, folder: UploadFolder): Promise<string | null> {
  if (!file || typeof file === 'string' || file.size === 0) return null;
  if (file.size > MAX_BYTES) throw new UploadError('Image must be 3 MB or smaller');
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = sniff(buf);
  if (!ext) throw new UploadError('Upload a JPG, PNG or WebP image');
  const dir = path.join(/*turbopackIgnore: true*/ UPLOAD_ROOT, folder);
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(/*turbopackIgnore: true*/ dir, name), buf);
  return `/media/${folder}/${name}`;
}

export function resolveMedia(parts: string[]): string | null {
  if (parts.length !== 2 || !(FOLDERS as readonly string[]).includes(parts[0]) || !/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(parts[1])) return null;
  return path.join(/*turbopackIgnore: true*/ UPLOAD_ROOT, parts[0], parts[1]);
}
