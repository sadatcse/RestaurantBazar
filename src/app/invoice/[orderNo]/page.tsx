import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/server/auth';
import { getOrder } from '@/lib/server/orders';
import { getPublicSettings } from '@/lib/server/settings';
import { formatTk } from '@/lib/money';
import { PAYMENT_LABEL } from '@/lib/settings/defaults';
import { PrintButton } from './PrintButton';

export const metadata: Metadata = { title: 'Invoice', robots: { index: false } };

export default async function Invoice({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/invoice/${orderNo}`);
  const scope = user.role === 'admin' ? {} : user.role === 'delivery' ? { assignedTo: user.id } : { userId: user.id };
  const [order, s] = await Promise.all([getOrder(orderNo, scope), getPublicSettings()]);
  if (!order) notFound();
  const date = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <main className="mx-auto max-w-3xl bg-white p-8 text-[#2A0B04] print:p-0">
      <div className="mb-6 flex justify-end print:hidden"><PrintButton /></div>
      <header className="flex items-start justify-between border-b-4 border-[#FFC628] pb-6">
        <div>
          <Image src="/brand/header-logo-straight.svg" alt={s.store.name} width={200} height={60} unoptimized className="h-14 w-auto" />
          <p className="mt-2 text-xs">{s.store.address}<br />{s.store.phone} · {s.store.email}</p>
        </div>
        <div className="text-right">
          <h1 className="text-3xl font-extrabold text-[#E0301E]">INVOICE</h1>
          <p className="mt-1 text-sm"><b>{order.orderNo}</b><br />{date(order.createdAt)}</p>
          <p className="mt-1 text-xs uppercase">Status: {order.status.replace(/_/g, ' ')} · {order.paymentStatus}</p>
        </div>
      </header>
      <section className="grid grid-cols-2 gap-6 py-6 text-sm">
        <div><p className="text-xs font-bold uppercase text-[#6B240F]">Bill to</p><p className="font-semibold">{order.restaurantName}</p><p>{order.contactName}<br />{order.phone}<br />{order.address}, {order.area}</p></div>
        <div className="text-right"><p className="text-xs font-bold uppercase text-[#6B240F]">Payment</p><p>{PAYMENT_LABEL[order.paymentMethod] ?? order.paymentMethod}</p></div>
      </section>
      <table className="w-full text-sm">
        <thead><tr className="bg-[#4E1608] text-left text-xs uppercase text-[#FFC628]"><th className="px-3 py-2">#</th><th className="px-3 py-2">Item</th><th className="px-3 py-2 text-right">Qty</th><th className="px-3 py-2 text-right">Unit</th><th className="px-3 py-2 text-right">Amount</th></tr></thead>
        <tbody>
          {order.items.map((i, k) => (<tr key={i.sku} className="border-b border-[#4E1608]/10"><td className="px-3 py-2">{k + 1}</td><td className="px-3 py-2">{i.name}<span className="block text-xs opacity-70">{i.variantLabel} · {i.sku}</span></td><td className="px-3 py-2 text-right">{i.qty}</td><td className="px-3 py-2 text-right">{formatTk(i.unitPrice)}</td><td className="px-3 py-2 text-right">{formatTk(i.lineTotal)}</td></tr>))}
        </tbody>
      </table>
      <div className="ml-auto mt-4 w-64 space-y-1 text-sm">
        <p className="flex justify-between"><span>Subtotal</span><span>{formatTk(order.subtotal)}</span></p>
        <p className="flex justify-between"><span>Delivery</span><span>{order.deliveryFee ? formatTk(order.deliveryFee) : 'Free'}</span></p>
        <p className="flex justify-between border-t-2 border-[#4E1608] pt-1 text-base font-extrabold"><span>Total</span><span>{formatTk(order.total)}</span></p>
        <p className="flex justify-between"><span>Paid</span><span>{formatTk(order.amountPaid)}</span></p>
        <p className="flex justify-between font-bold text-[#E0301E]"><span>Due</span><span>{formatTk(Math.max(0, order.total - order.amountPaid))}</span></p>
      </div>
      <footer className="mt-12 border-t border-[#4E1608]/10 pt-4 text-center text-xs opacity-70">Thank you for ordering from {s.store.name}. Goods once accepted are subject to our Refund Policy.</footer>
    </main>
  );
}
