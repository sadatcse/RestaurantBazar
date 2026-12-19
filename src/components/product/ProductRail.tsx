'use client';
import { useRef } from 'react';
import type { Product } from '@/lib/catalog/types';
import { ChevronLeft, ChevronRight } from '@/components/ui/icons';
import { ProductCard } from './ProductCard';

export function ProductRail({ products, label }: { products: Product[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <div className="relative">
      <div ref={ref} className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2" role="list" aria-label={label}>
        {products.map((p) => (
          <div key={p.id} role="listitem" className="w-[46%] shrink-0 snap-start sm:w-[31%] md:w-[23%] xl:w-[18.5%] 2xl:w-[15.5%]">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
      {products.length > 4 && (
        <>
          <button type="button" onClick={() => scroll(-1)} className="absolute -left-3 top-1/3 hidden size-10 place-items-center rounded-full border border-line/10 bg-surface text-ink shadow-lg hover:bg-primary-50 md:grid dark:hover:bg-surface-2" aria-label={`Scroll ${label} left`}>
            <ChevronLeft />
          </button>
          <button type="button" onClick={() => scroll(1)} className="absolute -right-3 top-1/3 hidden size-10 place-items-center rounded-full border border-line/10 bg-surface text-ink shadow-lg hover:bg-primary-50 md:grid dark:hover:bg-surface-2" aria-label={`Scroll ${label} right`}>
            <ChevronRight />
          </button>
        </>
      )}
    </div>
  );
}
