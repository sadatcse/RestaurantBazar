import 'server-only';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
    public expose = status < 500,
  ) {
    super(message);
  }
}

export function toAppError(err: unknown): AppError {
  if (err instanceof AppError) return err;
  if (err instanceof ZodError)
    return new AppError(400, 'VALIDATION_ERROR', 'Invalid request', err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })));
  const code = (err as { code?: string })?.code;
  if (code === 'ER_DUP_ENTRY') return new AppError(409, 'DUPLICATE', 'Resource already exists');
  return new AppError(500, 'INTERNAL_ERROR', 'Something went wrong', undefined, false);
}

/** Wraps a route handler so every failure returns the same JSON error shape. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (err) {
      const e = toAppError(err);
      const requestId = crypto.randomUUID();
      if (e.status >= 500) console.error(JSON.stringify({ level: 'error', requestId, code: e.code, err: String(err) }));
      return NextResponse.json(
        { error: { code: e.code, message: e.expose ? e.message : 'Something went wrong', details: e.expose ? e.details : undefined, requestId } },
        { status: e.status },
      );
    }
  };
}

export const ok = <T>(data: T, init?: ResponseInit) => NextResponse.json({ data }, init);
