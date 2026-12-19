'use client';
import { useActionState, useMemo, useState } from 'react';
import { savePurchaseAction, saveVendorAction } from '@/features/admin/people';
import { Button } from '@/components/ui/Button';
import { Field, FormMessage, inputClass } from '@/components/ui/Field';
import { formatTk } from '@/lib/money';

export interface VendorData { id?: number; name?: string; company?: string; phone?: string; email?: string; address?: string; note?: string; isActive?: boolean; products?: string[] }

export function VendorForm({ v, products }: { v?: VendorData; products: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(saveVendorAction, undefined);
  const [filter, setFilter] = useState('');
  const e = state?.errors ?? {};
  const chosen = new Set(v?.products ?? []);
  return (
    <form action={action} className="card space-y-4 p-5" noValidate>
      <h2 className="font-extrabold">{v?.id ? 'Vendor details' : 'Add vendor'}</h2>
      {v?.id && <input type="hidden" name="id" value={v.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field name="name" label="Contact name" error={e.name}><input id="name" name="name" defaultValue={v?.name} className={inputClass} /></Field>
        <Field name="company" label="Company"><input id="company" name="company" defaultValue={v?.company} className={inputClass} /></Field>
        <Field name="phone" label="Phone"><input id="phone" name="phone" defaultValue={v?.phone} inputMode="tel" className={inputClass} /></Field>
        <Field name="email" label="Email"><input id="email" name="email" type="email" defaultValue={v?.email} className={inputClass} /></Field>
      </div>
      <Field name="address" label="Address"><input id="address" name="address" defaultValue={v?.address} className={inputClass} /></Field>
      <Field name="note" label="Note (payment terms, delivery days…)"><input id="note" name="note" defaultValue={v?.note} className={inputClass} /></Field>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink">Products this vendor supplies</legend>
        <input value={filter} onChange={(ev) => setFilter(ev.target.value)} placeholder="Filter products" className={`${inputClass} mb-2`} aria-label="Filter products" />
        <ul className="max-h-56 space-y-1 overflow-y-auto rounded-xl border border-line/10 p-2">
          {products.map((p) => (
            <li key={p.id} className={filter && !p.name.toLowerCase().includes(filter.toLowerCase()) ? 'hidden' : ''}>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="products" value={p.id} defaultChecked={chosen.has(p.id)} className="accent-chili-500" /> {p.name}</label>
            </li>
          ))}
        </ul>
      </fieldset>
      {v?.id && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={v.isActive ?? true} className="accent-chili-500" /> Active</label>}
      <FormMessage state={state} />
      <Button type="submit" variant="brand" disabled={pending}>{pending ? 'Saving…' : 'Save vendor'}</Button>
    </form>
  );
}

export interface PurchaseOption { variantId: number; label: string; cost: number; supplied: boolean }

export function PurchaseForm({ vendorId, options }: { vendorId: number; options: PurchaseOption[] }) {
  const [state, action, pending] = useActionState(savePurchaseAction, undefined);
  const [rows, setRows] = useState([{ key: 0, variantId: 0, qty: 0, cost: 0 }]);
  const [discount, setDiscount] = useState(0);
  const sorted = useMemo(() => [...options].sort((a, b) => Number(b.supplied) - Number(a.supplied) || a.label.localeCompare(b.label)), [options]);
  const subtotal = rows.reduce((s, r) => s + r.qty * r.cost * 100, 0);
  const small = 'h-10 w-full rounded-lg border border-line/15 bg-surface px-2 text-sm text-ink';
  const set = (key: number, patch: Partial<(typeof rows)[number]>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[1fr_360px]" noValidate>
      <input type="hidden" name="vendorId" value={vendorId} />
      <section className="card space-y-3 p-5">
        <div className="flex items-center justify-between"><h2 className="font-extrabold">Items received</h2><Button variant="ghost" size="sm" onClick={() => setRows((r) => [...r, { key: Date.now(), variantId: 0, qty: 0, cost: 0 }])}>+ Add line</Button></div>
        {rows.map((r) => (
          <div key={r.key} className="grid gap-2 rounded-xl border border-line/10 p-3 sm:grid-cols-[1fr_90px_110px_auto]">
            <select name="p_variant" value={r.variantId || ''} onChange={(ev) => { const o = options.find((x) => x.variantId === Number(ev.target.value)); set(r.key, { variantId: Number(ev.target.value), cost: o ? o.cost / 100 : r.cost }); }} className={small} aria-label="Product">
              <option value="">Choose product</option>
              {sorted.map((o) => <option key={o.variantId} value={o.variantId}>{o.supplied ? '★ ' : ''}{o.label}</option>)}
            </select>
            <input name="p_qty" type="number" min={1} value={r.qty || ''} onChange={(ev) => set(r.key, { qty: Number(ev.target.value) })} placeholder="Qty" className={small} aria-label="Quantity" />
            <input name="p_cost" type="number" min={0} step="0.01" value={r.cost || ''} onChange={(ev) => set(r.key, { cost: Number(ev.target.value) })} placeholder="Unit cost ৳" className={small} aria-label="Unit cost" />
            <Button variant="ghost" size="sm" className="text-chili-600" disabled={rows.length === 1} onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}>Remove</Button>
          </div>
        ))}
        <p className="text-xs text-muted">★ = products this vendor supplies. Saving adds these quantities to stock and updates the unit cost.</p>
      </section>
      <aside className="card h-fit space-y-3 p-5">
        <h2 className="font-extrabold">Bill</h2>
        <label className="block text-sm font-semibold">Bill number<input name="billNo" className={`${inputClass} mt-1`} /></label>
        <label className="block text-sm font-semibold">Bill date<input name="billDate" type="date" defaultValue={new Date().toISOString().slice(0, 10)} className={`${inputClass} mt-1`} /></label>
        <label className="block text-sm font-semibold">Discount (৳)<input name="discount" type="number" min={0} step="0.01" value={discount || ''} onChange={(ev) => setDiscount(Number(ev.target.value))} className={`${inputClass} mt-1`} /></label>
        <div className="space-y-1 rounded-xl bg-surface-2 p-3 text-sm">
          <p className="flex justify-between"><span>Subtotal</span><b>{formatTk(subtotal)}</b></p>
          <p className="flex justify-between"><span>Total</span><b className="text-ink">{formatTk(Math.max(0, subtotal - discount * 100))}</b></p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-sm font-semibold">Paid now (৳)<input name="paid" type="number" min={0} step="0.01" className={`${inputClass} mt-1`} /></label>
          <label className="block text-sm font-semibold">Method<select name="method" className={`${inputClass} mt-1`}><option value="cash">Cash</option><option value="bank">Bank</option><option value="bkash">bKash</option><option value="cheque">Cheque</option></select></label>
        </div>
        <label className="block text-sm font-semibold">Note<input name="note" className={`${inputClass} mt-1`} /></label>
        <FormMessage state={state} />
        <Button type="submit" variant="brand" size="lg" className="w-full" disabled={pending}>{pending ? 'Saving…' : 'Save bill & add stock'}</Button>
      </aside>
    </form>
  );
}
