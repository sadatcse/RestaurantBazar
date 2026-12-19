'use client';
import { useActionState } from 'react';
import { saveGeneralAction, savePaymentsAction } from '@/features/admin/settings';
import { saveAreaAction } from '@/features/admin/people';
import type { StoreSettings } from '@/lib/settings/defaults';
import { Button } from '@/components/ui/Button';
import { FormMessage, inputClass } from '@/components/ui/Field';

const L = ({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) => (
  <label className="block text-sm font-semibold text-ink">{label}<span className="mt-1 block font-normal">{children}</span>{hint && <span className="mt-1 block text-xs font-normal text-muted">{hint}</span>}</label>
);
const tk = (p: number) => String(p / 100);

export function GeneralSettingsForm({ s }: { s: StoreSettings }) {
  const [state, action, pending] = useActionState(saveGeneralAction, undefined);
  return (
    <form action={action} className="space-y-6" noValidate>
      <section className="card grid gap-4 p-5 md:grid-cols-2">
        <h2 className="font-extrabold md:col-span-2">Store information</h2>
        <L label="Store name"><input name="name" defaultValue={s.store.name} className={inputClass} /></L>
        <L label="Tagline"><input name="tagline" defaultValue={s.store.tagline} className={inputClass} /></L>
        <L label="Phone / hotline"><input name="phone" defaultValue={s.store.phone} className={inputClass} /></L>
        <L label="Email"><input name="email" type="email" defaultValue={s.store.email} className={inputClass} /></L>
        <L label="Address"><input name="address" defaultValue={s.store.address} className={inputClass} /></L>
        <L label="Opening hours"><input name="hours" defaultValue={s.store.hours} className={inputClass} /></L>
        <L label="Facebook page URL"><input name="facebook" defaultValue={s.store.facebook} className={inputClass} /></L>
      </section>
      <section className="card grid gap-4 p-5 md:grid-cols-2">
        <h2 className="font-extrabold md:col-span-2">Delivery rules</h2>
        <L label="Free delivery from (৳)" hint="0 = never free"><input name="freeDeliveryFrom" type="number" min={0} defaultValue={tk(s.delivery.freeDeliveryFrom)} className={inputClass} /></L>
        <L label="Minimum order (৳)"><input name="minOrder" type="number" min={0} defaultValue={tk(s.delivery.minOrder)} className={inputClass} /></L>
        <L label="Same-day order cutoff"><input name="sameDayCutoff" type="time" defaultValue={s.delivery.sameDayCutoff} className={inputClass} /></L>
        <L label="Delivery note (shown at checkout)"><input name="deliveryNote" defaultValue={s.delivery.note} className={inputClass} /></L>
        <p className="text-xs text-muted md:col-span-2">Delivery fee per area and which areas you serve are set under <a href="/admin/settings/areas" className="underline">Delivery areas</a>.</p>
      </section>
      <section className="card grid gap-4 p-5 md:grid-cols-2">
        <h2 className="font-extrabold md:col-span-2">Live chat (WhatsApp)</h2>
        <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" name="whatsappEnabled" defaultChecked={s.chat.whatsappEnabled} className="accent-chili-500" /> Show the chat button on the website</label>
        <L label="WhatsApp number" hint="Country code + number, e.g. 8801712345678"><input name="whatsappNumber" defaultValue={s.chat.whatsappNumber} inputMode="tel" className={inputClass} /></L>
        <L label="Default message"><input name="whatsappMessage" defaultValue={s.chat.whatsappMessage} className={inputClass} /></L>
        <L label="Messenger link (optional)" hint="e.g. https://m.me/yourpage"><input name="messengerUrl" defaultValue={s.chat.messengerUrl} className={inputClass} /></L>
      </section>
      <section className="card grid gap-4 p-5">
        <h2 className="font-extrabold">SEO (home page and defaults)</h2>
        <L label="Title" hint="About 50–60 characters"><input name="seoTitle" defaultValue={s.seo.title} maxLength={120} className={inputClass} /></L>
        <L label="Meta description" hint="About 150–160 characters"><textarea name="seoDescription" defaultValue={s.seo.description} rows={3} maxLength={300} className={`${inputClass} h-auto py-2`} /></L>
        <L label="Keywords (comma separated)"><input name="seoKeywords" defaultValue={s.seo.keywords} className={inputClass} /></L>
      </section>
      <FormMessage state={state} />
      <Button type="submit" variant="brand" size="lg" disabled={pending}>{pending ? 'Saving…' : 'Save settings'}</Button>
    </form>
  );
}

export function PaymentSettingsForm({ p, saved, hasSecret }: { p: StoreSettings['payments']; saved: Record<string, boolean>; hasSecret: boolean }) {
  const [state, action, pending] = useActionState(savePaymentsAction, undefined);
  const secret = (name: string, label: string) => (
    <L label={label} hint={saved[name] ? 'Saved (encrypted). Leave empty to keep it.' : 'Not saved yet'}>
      <input name={name} type="password" autoComplete="off" placeholder={saved[name] ? '••••••••' : ''} className={inputClass} />
    </L>
  );
  const mode = (name: string, v: string) => (
    <L label="Mode"><select name={name} defaultValue={v} className={inputClass}><option value="sandbox">Sandbox (testing)</option><option value="live">Live</option></select></L>
  );
  const card = 'card grid gap-4 p-5 md:grid-cols-2';
  return (
    <form action={action} className="space-y-6" noValidate>
      {!hasSecret && <p role="alert" className="rounded-xl bg-primary-100 p-4 text-sm text-cocoa-700 dark:bg-primary-500/15 dark:text-primary-300">Add <code>APP_SECRET</code> (32+ random characters) to the server env file so gateway secrets can be stored encrypted.</p>}
      <section className={card}>
        <h2 className="font-extrabold md:col-span-2">Offline methods</h2>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="cod.enabled" defaultChecked={p.cod.enabled} className="accent-chili-500" /> Cash / bKash / Nagad on delivery</label>
        <L label="Label"><input name="cod.label" defaultValue={p.cod.label} className={inputClass} /></L>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="credit.enabled" defaultChecked={p.credit.enabled} className="accent-chili-500" /> Pay later (credit) for approved accounts</label>
        <L label="Label"><input name="credit.label" defaultValue={p.credit.label} className={inputClass} /></L>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="bank.enabled" defaultChecked={p.bank.enabled} className="accent-chili-500" /> Bank transfer</label>
        <L label="Label"><input name="bank.label" defaultValue={p.bank.label} className={inputClass} /></L>
        <div className="md:col-span-2"><L label="Bank details shown at checkout"><textarea name="bank.details" defaultValue={p.bank.details} rows={3} className={`${inputClass} h-auto py-2`} placeholder={'Bank: …\nAccount name: …\nAccount no: …\nBranch / routing: …'} /></L></div>
      </section>
      <section className={card}>
        <div className="md:col-span-2"><h2 className="font-extrabold">bKash (Tokenized Checkout)</h2><p className="text-xs text-muted">From your bKash merchant / PGW account. Test in sandbox first.</p></div>
        <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" name="bkash.enabled" defaultChecked={p.bkash.enabled} className="accent-chili-500" /> Enable bKash online payment</label>
        {mode('bkash.mode', p.bkash.mode)}
        <L label="App key"><input name="bkash.appKey" defaultValue={p.bkash.appKey} className={inputClass} /></L>
        <L label="Username"><input name="bkash.username" defaultValue={p.bkash.username} className={inputClass} /></L>
        {secret('bkash.appSecret', 'App secret')}
        {secret('bkash.password', 'Password')}
      </section>
      <section className={card}>
        <div className="md:col-span-2"><h2 className="font-extrabold">Nagad</h2><p className="text-xs text-muted">Credentials are stored now; online Nagad checkout is switched on after the Nagad merchant integration is approved and tested.</p></div>
        <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" name="nagad.enabled" defaultChecked={p.nagad.enabled} className="accent-chili-500" /> Enable Nagad online payment</label>
        {mode('nagad.mode', p.nagad.mode)}
        <L label="Merchant ID"><input name="nagad.merchantId" defaultValue={p.nagad.merchantId} className={inputClass} /></L>
        <L label="Merchant number"><input name="nagad.merchantNumber" defaultValue={p.nagad.merchantNumber} className={inputClass} /></L>
        <L label="Nagad PG public key"><textarea name="nagad.pgPublicKey" defaultValue={p.nagad.pgPublicKey} rows={3} className={`${inputClass} h-auto py-2 font-mono text-xs`} /></L>
        {secret('nagad.merchantPrivateKey', 'Merchant private key')}
      </section>
      <section className={card}>
        <div className="md:col-span-2"><h2 className="font-extrabold">SSLCommerz (cards, mobile & internet banking)</h2><p className="text-xs text-muted">Store ID and password from your SSLCommerz merchant panel.</p></div>
        <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" name="sslcommerz.enabled" defaultChecked={p.sslcommerz.enabled} className="accent-chili-500" /> Enable SSLCommerz</label>
        {mode('sslcommerz.mode', p.sslcommerz.mode)}
        <L label="Store ID"><input name="sslcommerz.storeId" defaultValue={p.sslcommerz.storeId} className={inputClass} /></L>
        {secret('sslcommerz.storePassword', 'Store password')}
      </section>
      <FormMessage state={state} />
      <Button type="submit" variant="brand" size="lg" disabled={pending}>{pending ? 'Saving…' : 'Save payment settings'}</Button>
    </form>
  );
}

export function AreaForm({ a }: { a?: { id: number; name: string; nameBn: string; fee: number; minOrder: number; isActive: boolean; sortOrder: number } }) {
  const [state, action, pending] = useActionState(saveAreaAction, undefined);
  const e = state?.errors ?? {};
  return (
    <form action={action} className="card space-y-3 p-5" noValidate>
      <h2 className="font-extrabold">{a ? `Edit ${a.name}` : 'Add delivery area'}</h2>
      {a && <input type="hidden" name="id" value={a.id} />}
      <L label="Area name"><input name="name" defaultValue={a?.name} className={inputClass} aria-invalid={!!e.name} /></L>
      {e.name && <p className="text-xs text-chili-600">{e.name}</p>}
      <L label="Bangla name"><input name="nameBn" defaultValue={a?.nameBn} className={`${inputClass} font-bn`} /></L>
      <div className="grid grid-cols-3 gap-2">
        <L label="Fee ৳"><input name="fee" type="number" min={0} defaultValue={a ? a.fee / 100 : 60} className={inputClass} /></L>
        <L label="Min order ৳"><input name="minOrder" type="number" min={0} defaultValue={a ? a.minOrder / 100 : 0} className={inputClass} /></L>
        <L label="Order"><input name="sortOrder" type="number" defaultValue={a?.sortOrder ?? 0} className={inputClass} /></L>
      </div>
      {e.fee && <p className="text-xs text-chili-600">{e.fee}</p>}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={a?.isActive ?? true} className="accent-chili-500" /> We deliver here now</label>
      <FormMessage state={state} />
      <Button type="submit" variant="brand" disabled={pending}>{pending ? 'Saving…' : 'Save area'}</Button>
    </form>
  );
}
