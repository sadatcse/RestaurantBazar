import { hash, verify } from '@node-rs/argon2';

/** Argon2id (OWASP minimum) with an optional server-side pepper. Shared by the app and scripts. */
const OPTS = { algorithm: 2 /* Argon2id */, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

function pepper(): Buffer | undefined {
  const p = process.env.PASSWORD_PEPPER;
  if (!p) {
    if (process.env.NODE_ENV === 'production') throw new Error('PASSWORD_PEPPER is not set');
    return undefined;
  }
  return Buffer.from(p);
}

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

export async function hashPassword(pw: string) {
  return hash(pw, { ...OPTS, secret: pepper() });
}

export async function verifyPassword(stored: string, pw: string) {
  try {
    return await verify(stored, pw, { secret: pepper() });
  } catch {
    return false;
  }
}

/** A real hash of a random string, so unknown phone numbers cost the same time as real ones. */
let dummy: Promise<string> | null = null;
export async function dummyVerify(pw: string) {
  dummy ??= hashPassword(crypto.randomUUID());
  await verifyPassword(await dummy, pw);
  return false;
}
