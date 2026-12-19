import Link from 'next/link';
import type { ReactNode } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { ButtonLink } from '@/components/ui/Button';
import { PhoneIcon } from '@/components/ui/icons';
import { getPublicSettings } from '@/lib/server/settings';
import { telHref } from '@/lib/money';

export const LEGAL_UPDATED = '19 December 2026';

import { legalLinks } from './links';

export interface LegalSection { title: string; body: ReactNode }

export async function LegalPage({ title, titleBn, intro, sections }: { title: string; titleBn: string; intro: ReactNode; sections: LegalSection[] }) {
  const { store } = await getPublicSettings();
  return (
    <>
      <PageHeader title={title} titleBn={titleBn}>
        <p className="mt-1 text-sm text-muted">Last updated: {LEGAL_UPDATED}</p>
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Legal pages" className="lg:sticky lg:top-32 lg:self-start">
          <ul className="flex gap-2 overflow-x-auto lg:flex-col">
            {legalLinks.map((l) => (
              <li key={l.href} className="shrink-0">
                <Link href={l.href} className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-surface-2 aria-[current=page]:bg-primary-100 aria-[current=page]:text-cocoa-700 dark:aria-[current=page]:bg-primary-500/15 dark:aria-[current=page]:text-primary-300"
                  aria-current={l.label === title ? 'page' : undefined}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="card space-y-8 p-5 sm:p-8">
          <div className="leading-relaxed">{intro}</div>
          {sections.map((s, i) => (
            <section key={s.title} aria-labelledby={`sec-${i}`}>
              <h2 id={`sec-${i}`} className="text-lg font-extrabold">{i + 1}. {s.title}</h2>
              <div className="mt-2 space-y-2 leading-relaxed [&_li]:ml-5 [&_li]:list-disc">{s.body}</div>
            </section>
          ))}
          <section className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-primary-100 p-5 sm:flex-row sm:items-center dark:bg-primary-500/15">
            <div>
              <h2 className="text-lg font-extrabold">Need clarification?</h2>
              <p className="text-sm">Our team is happy to answer any question about this policy.</p>
            </div>
            <ButtonLink href={telHref(store.phone)} variant="primary"><PhoneIcon /> Call {store.phone}</ButtonLink>
          </section>
        </article>
      </div>
    </>
  );
}
