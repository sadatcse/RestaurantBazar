import Link from 'next/link';
import type { ReactNode } from 'react';

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  /** Shown as the card title on small screens. */
  primary?: boolean;
  align?: 'right';
  hideOnCard?: boolean;
}

/** One data set, two presentations: cards below lg, a table from lg. */
export function DataView<T>({ rows, columns, rowKey, rowHref, empty = 'Nothing here yet.', caption }: {
  rows: T[]; columns: Column<T>[]; rowKey: (r: T) => string | number; rowHref?: (r: T) => string; empty?: ReactNode; caption?: string;
}) {
  if (!rows.length) return <div className="card p-10 text-center text-sm text-muted">{empty}</div>;
  const primary = columns.find((c) => c.primary) ?? columns[0];
  return (
    <>
      <ul className="space-y-3 lg:hidden">
        {rows.map((r) => (
          <li key={rowKey(r)} className="card relative p-4">
            <div className="mb-2 font-semibold text-ink">
              {rowHref ? <Link href={rowHref(r)} className="after:absolute after:inset-0 after:content-['']">{primary.cell(r)}</Link> : primary.cell(r)}
            </div>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm">
              {columns.filter((c) => c !== primary && !c.hideOnCard).map((c) => (
                <div key={c.header} className="min-w-0"><dt className="text-[11px] uppercase tracking-wide text-muted">{c.header}</dt><dd className="relative z-10 truncate">{c.cell(r)}</dd></div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <div className="card hidden overflow-x-auto lg:block">
        <table className="w-full text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b border-line/10 text-left text-xs uppercase tracking-wide text-muted">
              {columns.map((c) => (<th key={c.header} scope="col" className={`whitespace-nowrap px-4 py-3 font-semibold ${c.align === 'right' ? 'text-right' : ''}`}>{c.header}</th>))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line/10">
            {rows.map((r) => (
              <tr key={rowKey(r)} className="hover:bg-surface-2/60">
                {columns.map((c) => (
                  <td key={c.header} className={`px-4 py-3 align-middle ${c.align === 'right' ? 'text-right tabular-nums' : ''}`}>
                    {c === primary && rowHref ? <Link href={rowHref(r)} className="font-semibold text-ink hover:text-chili-600 hover:underline">{c.cell(r)}</Link> : c.cell(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function Pager({ page, totalPages, href }: { page: number; totalPages: number; href: (p: number) => string }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-2">
      {page > 1 && <Link className="rounded-xl border border-line/15 bg-surface px-4 py-2 text-sm font-semibold hover:bg-surface-2" href={href(page - 1)}>← Previous</Link>}
      <span className="px-3 text-sm text-muted">Page {page} of {totalPages}</span>
      {page < totalPages && <Link className="rounded-xl border border-line/15 bg-surface px-4 py-2 text-sm font-semibold hover:bg-surface-2" href={href(page + 1)}>Next →</Link>}
    </nav>
  );
}

export const fmtDate = (iso: string, withTime = true) =>
  new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', year: 'numeric', ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}) });

export function qs(base: Record<string, string | number | undefined | null>, over: Record<string, string | number | undefined | null> = {}) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...base, ...over })) if (v !== undefined && v !== null && v !== '') p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : '';
}
