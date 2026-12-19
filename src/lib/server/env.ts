import 'server-only';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  NEXT_PUBLIC_SITE_URL: z.string().url().default('http://localhost:3000'),
  /** Optional single URL, e.g. mysql://user:pass@localhost:3306/dbname (URL-encode special characters in the password). Wins over DB_*. */
  DATABASE_URL: z.string().trim().optional().transform((v) => v || undefined)
    .refine((v) => !v || /^mysql:\/\//.test(v), 'must start with mysql://'),
  APP_SECRET: z.string().min(32, 'must be at least 32 characters').optional(),
  UPLOAD_DIR: z.string().optional(),
  PASSWORD_PEPPER: z.string().min(32, 'must be at least 32 characters').optional(),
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

/** True when MySQL is configured (DATABASE_URL or all DB_*). Otherwise the site runs on the built-in demo catalog. */
export const dbConfigured = Boolean(env.DATABASE_URL || (env.DB_HOST && env.DB_NAME && env.DB_USER && env.DB_PASSWORD));
