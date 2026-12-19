'use client';
import { useRouter } from 'next/navigation';
import type { CartLine } from '@/features/cart/store';
import { useCart } from '@/features/cart/store';
import { Button } from '@/components/ui/Button';
import { RepeatIcon } from '@/components/ui/icons';

export function ReorderButton({ lines }: { lines: CartLine[] }) {
  const add = useCart((s) => s.add);
  const router = useRouter();
  if (!lines.length) return null;
  return (
    <Button variant="secondary" onClick={() => { for (const { qty, ...l } of lines) add(l, qty); router.push('/cart'); }}>
      <RepeatIcon width={18} height={18} /> Reorder
    </Button>
  );
}
