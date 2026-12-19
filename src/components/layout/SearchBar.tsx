'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { SearchIcon } from '@/components/ui/icons';

export function SearchBar({ className = '' }: { className?: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  return (
    <form
      role="search"
      className={`relative ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        const term = q.trim();
        router.push(term ? `/search?q=${encodeURIComponent(term)}` : '/products');
      }}
    >
      <label htmlFor="site-search" className="sr-only">Search products</label>
      <input
        id="site-search"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search sauce, cheese, oil… (যেমন: সস, চিজ, তেল)"
        className="h-11 w-full rounded-xl border border-line/10 bg-surface-2 pl-4 pr-12 text-sm text-ink placeholder:text-muted focus:border-chili-500 focus:bg-surface focus:outline-none"
        maxLength={100}
        autoComplete="off"
      />
      <button type="submit" className="absolute right-1 top-1 grid size-9 place-items-center rounded-lg bg-primary-500 text-cocoa-700 hover:bg-primary-400" aria-label="Search">
        <SearchIcon width={18} height={18} />
      </button>
    </form>
  );
}
