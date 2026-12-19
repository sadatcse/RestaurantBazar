import { PROGRESS, STATUS_LABEL, type OrderStatus } from '@/features/orders/status';
import { CheckIcon } from '@/components/ui/icons';

const fmt = (iso: string) => new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export function OrderTimeline({ status, log }: { status: OrderStatus; log: { status: OrderStatus; note: string; createdAt: string }[] }) {
  if (status === 'cancelled') {
    const c = [...log].reverse().find((l) => l.status === 'cancelled');
    return <p className="rounded-xl bg-chili-50 p-4 text-sm text-chili-700 dark:bg-chili-500/10 dark:text-chili-400">This order was cancelled{c ? ` on ${fmt(c.createdAt)}` : ''}.{c?.note ? ` Note: ${c.note}` : ''}</p>;
  }
  const reached = PROGRESS.indexOf(status);
  return (
    <ol className="space-y-0">
      {PROGRESS.map((s, i) => {
        const at = [...log].reverse().find((l) => l.status === s);
        const done = i <= reached;
        return (
          <li key={s} className="relative flex gap-3 pb-6 last:pb-0">
            {i < PROGRESS.length - 1 && <span className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 ${i < reached ? 'bg-leaf-500' : 'bg-line/15'}`} aria-hidden />}
            <span className={`grid size-8 shrink-0 place-items-center rounded-full ${done ? 'bg-leaf-500 text-white' : 'border-2 border-line/20 text-muted'}`}>{done ? <CheckIcon width={16} height={16} /> : <span className="text-xs">{i + 1}</span>}</span>
            <div className="pt-1">
              <p className={`text-sm font-semibold ${done ? 'text-ink' : 'text-muted'}`}>{STATUS_LABEL[s]}{i === reached && <span className="ml-2 rounded bg-primary-100 px-1.5 text-[11px] text-cocoa-700 dark:bg-primary-500/15 dark:text-primary-300">current</span>}</p>
              {at && <p className="text-xs text-muted">{fmt(at.createdAt)}{at.note ? ` · ${at.note}` : ''}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
