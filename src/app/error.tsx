'use client';
import { Button } from '@/components/ui/Button';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="card grid place-items-center gap-3 p-16 text-center" role="alert">
      <h1 className="text-2xl font-extrabold">Something went wrong</h1>
      <p className="text-sm text-muted">Please try again. If it keeps happening, call us.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
