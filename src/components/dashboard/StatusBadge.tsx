import { STATUS_LABEL, STATUS_TONE, isStatus } from '@/features/orders/status';

export function StatusBadge({ status }: { status: string }) {
  const s = isStatus(status) ? status : 'pending';
  return <span className={`inline-flex items-center whitespace-nowrap rounded-lg px-2 py-0.5 text-xs font-semibold ${STATUS_TONE[s]}`}>{STATUS_LABEL[s]}</span>;
}
