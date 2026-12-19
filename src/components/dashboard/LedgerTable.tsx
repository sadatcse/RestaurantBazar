import { formatTk } from '@/lib/money';
import { fmtDate } from './DataView';

export interface LedgerRow { id: number; date: string; type: string; ref: string; note: string; method: string; debit: number; credit: number }

/**
 * Ledger with running balance.
 * customer: debit = billed, credit = paid, balance = due.
 * vendor:   credit = bill (we owe), debit = paid, balance = payable.
 */
export function LedgerTable({ rows, mode }: { rows: LedgerRow[]; mode: 'customer' | 'vendor' }) {
  const withBal = runningBalance(rows, mode);
  if (!rows.length) return <div className="card p-10 text-center text-sm text-muted">No entries yet.</div>;
  const inLabel = mode === 'customer' ? 'Billed' : 'Bill';
  const outLabel = 'Paid';
  const inOf = (r: LedgerRow) => (mode === 'customer' ? r.debit : r.credit);
  const outOf = (r: LedgerRow) => (mode === 'customer' ? r.credit : r.debit);
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead><tr className="border-b border-line/10 text-left text-xs uppercase tracking-wide text-muted">
          <th scope="col" className="px-4 py-3">Date</th><th scope="col" className="px-4 py-3">Entry</th><th scope="col" className="px-4 py-3">Reference</th>
          <th scope="col" className="px-4 py-3 text-right">{inLabel}</th><th scope="col" className="px-4 py-3 text-right">{outLabel}</th><th scope="col" className="px-4 py-3 text-right">Balance</th>
        </tr></thead>
        <tbody className="divide-y divide-line/10">
          {[...withBal].reverse().map((r) => (
            <tr key={r.id}>
              <td className="whitespace-nowrap px-4 py-2.5">{fmtDate(r.date)}</td>
              <td className="px-4 py-2.5"><span className="capitalize">{r.type}</span>{r.method && <span className="text-muted"> · {r.method}</span>}<span className="block text-xs text-muted">{r.note}</span></td>
              <td className="px-4 py-2.5">{r.ref}</td>
              <td className="px-4 py-2.5 text-right tabular-nums">{inOf(r) ? formatTk(inOf(r)) : ''}</td>
              <td className="px-4 py-2.5 text-right tabular-nums text-leaf-600">{outOf(r) ? formatTk(outOf(r)) : ''}</td>
              <td className={`px-4 py-2.5 text-right font-semibold tabular-nums ${r.bal > 0 ? 'text-chili-600' : 'text-ink'}`}>{r.bal < 0 ? `-${formatTk(-r.bal)}` : formatTk(r.bal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function runningBalance(rows: LedgerRow[], mode: 'customer' | 'vendor') {
  const out: (LedgerRow & { bal: number })[] = [];
  for (const r of rows) out.push({ ...r, bal: (out.at(-1)?.bal ?? 0) + (mode === 'customer' ? r.debit - r.credit : r.credit - r.debit) });
  return out;
}
