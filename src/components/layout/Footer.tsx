import Image from 'next/image';
import Link from 'next/link';
import { getCategoryTree } from '@/lib/catalog/repository';
import { getPublicSettings } from '@/lib/server/settings';
import { telHref } from '@/lib/money';
import { legalLinks } from '@/components/legal/links';

export async function Footer() {
  const [categories, s] = await Promise.all([getCategoryTree(), getPublicSettings()]);
  const year = new Date().getFullYear();
  const col = 'text-sm font-bold uppercase tracking-[0.18em] text-primary-400';
  return (
    <footer className="mt-16 bg-cocoa-600 text-primary-100">
      <div className="shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Image src="/brand/footer-logo-dark-straight.png" alt={s.store.name} width={240} height={72} className="h-14 w-auto" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-primary-100/80">{s.store.tagline}. Sauces, cheese, oil, rice, spices, frozen food and packaging at wholesale prices, with bulk discounts for restaurants, cafés and cloud kitchens.</p>
          <p className="mt-2 font-bn text-sm text-primary-300" lang="bn">রেস্টুরেন্টের সব বাজার এক জায়গায়</p>
          <ul className="mt-5 space-y-1.5 text-sm">
            <li><a href={telHref(s.store.phone)} className="text-lg font-bold text-white hover:underline">{s.store.phone}</a></li>
            <li><a href={`mailto:${s.store.email}`} className="hover:underline">{s.store.email}</a></li>
            <li className="text-primary-100/80">{s.store.address}</li>
            <li className="text-primary-100/80">{s.store.hours}</li>
          </ul>
        </div>
        <div>
          <h2 className={col}>Shop</h2>
          <ul className="mt-4 space-y-2 text-sm text-primary-100/80">
            {categories.slice(0, 8).map((c) => (<li key={c.id}><Link href={`/category/${c.slug}`} className="hover:text-white">{c.name}</Link></li>))}
            <li><Link href="/categories" className="font-semibold text-primary-300 hover:text-white">All categories →</Link></li>
          </ul>
        </div>
        <div>
          <h2 className={col}>Customer care</h2>
          <ul className="mt-4 space-y-2 text-sm text-primary-100/80">
            <li><Link href="/track-order" className="hover:text-white">Track your order</Link></li>
            <li><Link href="/account" className="hover:text-white">My account</Link></li>
            <li><Link href="/account/orders" className="hover:text-white">Order history</Link></li>
            <li><Link href="/register" className="hover:text-white">Open a business account</Link></li>
            <li><Link href="/brands" className="hover:text-white">All brands</Link></li>
            <li><Link href="/offers" className="hover:text-white">Offers & bulk deals</Link></li>
          </ul>
        </div>
        <div>
          <h2 className={col}>Policies</h2>
          <ul className="mt-4 space-y-2 text-sm text-primary-100/80">
            {legalLinks.map((l) => (<li key={l.href}><Link href={l.href} className="hover:text-white">{l.label}</Link></li>))}
          </ul>
          <h2 className={`${col} mt-6`}>We accept</h2>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            {['Cash on delivery', 'bKash', 'Nagad', 'Cards', 'Bank transfer'].map((m) => (<li key={m} className="rounded-lg bg-white/10 px-2.5 py-1">{m}</li>))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="shell flex flex-col items-center justify-between gap-3 py-4 text-xs text-primary-100/70 sm:flex-row">
          <p>© {year} {s.store.name}. All rights reserved.</p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              {[{ href: '/track-order', label: 'Track Order' }, ...legalLinks].map((l, i) => (
                <li key={l.href} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden>•</span>}
                  <Link href={l.href} className="hover:text-white hover:underline">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
