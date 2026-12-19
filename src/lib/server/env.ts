import 'server-only';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  NEXT_PUBLIC_SITE_URL: z.string().url().default('http://localhost:3000'),
  DB_HOST: z.string().trim().optional().transform((v) => v || undefined),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_NAME: z.string().trim().optional().transform((v) => v || undefined),
  DB_USER: z.string().trim().optional().transform((v) => v || undefined),
  DB_PASSWORD: z.string().optional().transform((v) => v || undefined),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  // Names only, never values.
  throw new Error(`Invalid environment: ${parsed.error.issues.map((i) => i.path.join('.')).join(', ')}`);
}

export const env = Object.freeze(parsed.data);

/** True when all MySQL settings are present. Otherwise the site runs on the built-in demo catalog. */
export const dbConfigured = Boolean(env.DB_HOST && env.DB_NAME && env.DB_USER && env.DB_PASSWORD);
