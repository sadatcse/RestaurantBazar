import { z } from 'zod';

const phone = z.string().trim().regex(/^(?:\+?88)?01[3-9]\d{8}$/, 'Enter a valid Bangladeshi mobile number (01XXXXXXXXX)');
const password = z.string().min(8, 'Use at least 8 characters').max(128, 'Use at most 128 characters');

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Enter your mobile number or email').max(190)
    .refine((v) => /^(?:\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g, '')) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid mobile number or email'),
  password: z.string().min(1, 'Enter your password').max(128),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(120),
  restaurantName: z.string().trim().min(2, 'Enter your restaurant or business name').max(160),
  email: z.string().trim().max(190).email('Enter a valid email').or(z.literal('')).optional().default(''),
  area: z.string().trim().min(2, 'Choose your area').max(80),
  address: z.string().trim().min(8, 'Enter the full delivery address').max(500),
});

export const registerSchema = profileSchema.extend({
  phone,
  password,
  confirm: z.string(),
  agree: z.literal('on', { errorMap: () => ({ message: 'Please accept the Terms of Use' }) }),
}).refine((d) => d.password === d.confirm, { path: ['confirm'], message: 'Passwords do not match' });

export const changePasswordSchema = z.object({ current: z.string().min(1, 'Enter your current password').max(128), password, confirm: z.string() })
  .refine((d) => d.password === d.confirm, { path: ['confirm'], message: 'Passwords do not match' });


export type FormState = { ok?: boolean; message?: string; errors?: Record<string, string> } | undefined;

export function fieldErrors(issues: z.ZodIssue[]) {
  const out: Record<string, string> = {};
  for (const i of issues) out[String(i.path[0])] ??= i.message;
  return out;
}
