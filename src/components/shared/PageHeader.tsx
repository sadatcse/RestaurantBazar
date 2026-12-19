import Link from 'next/link';
import type { ReactNode } from 'react';

export function PageHeader({ title, titleBn, crumbs = [], children }: { title: string; titleBn?: string; crumbs?: { href: string; label: string }[]; children?: ReactNode }) {
  return (
    <div className="mb-6">
      <nav aria-label="Breadcrumb" className="mb-2 text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/" className="hover:text-chili-600">Home</Link></li>
          {crumbs.map((c) => (<li key={c.href} className="flex items-center gap-1"><span aria-hidden>/</span><Link href={c.href} className="hover:text-chili-600">{c.label}</Link></li>))}
          <li className="flex items-center gap-1" aria-current="page"><span aria-hidden>/</span><span className="text-ink">{title}</span></li>
        </ol>
      </nav>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
      {titleBn && <p className="font-bn text-muted" lang="bn">{titleBn}</p>}
      {children}
    </div>
  );
}
