import Image from 'next/image';
import Link from 'next/link';
import { getCategories, listProducts } from '@/lib/catalog/repository';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { ProductRail } from '@/components/product/ProductRail';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ButtonLink } from '@/components/ui/Button';
import { BoxIcon, ClockIcon, TagIcon, WalletIcon } from '@/components/ui/icons';
import { toneClass } from '@/components/shared/tones';

export const revalidate = 300;

const promos = [
  { href: '/category/sauces-condiments', title: 'Sauces for every cuisine', text: 'BBQ, mayo, peri-peri, soy & oyster', img: '/products/p29.webp', cls: 'bg-chili-500 text-white' },
  { href: '/category/syrups-beverage', title: 'Café & dessert corner', text: 'Syrups, cocoa, coffee creamer', img: '/products/p27.webp', cls: 'bg-cocoa-600 text-white' },
  { href: '/category/canned-jarred', title: 'Ready-to-use cans & jars', text: 'Tuna, mushroom, baby corn', img: '/products/p25.webp', cls: 'bg-leaf-500 text-white' },
];

const features = [
  { icon: BoxIcon, title: '500+ kitchen items', text: 'One supplier for the whole kitchen' },
  { icon: WalletIcon, title: 'Pay on delivery', text: 'Cash, bKash or Nagad' },
  { icon: ClockIcon, title: 'Next-morning delivery', text: 'Order by 10 PM, get it before lunch' },
  { icon: TagIcon, title: 'Wholesale prices', text: 'Better rates for bulk orders' },
];

export default async function HomePage() {
  const categories = await getCategories();
  const [featured, ...rails] = await Promise.all([
    listProducts({ limit: 12 }),
    ...categories.map((c) => listProducts({ category: c.slug, limit: 12 })),
  ]);

  return (
    <div className="space-y-10">
      <HeroCarousel />

      <section aria-label="Why RestaurantBazar" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card flex items-center gap-3 p-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-100 text-chili-500 dark:bg-primary-500/15"><Icon /></span>
            <p className="text-xs text-muted"><b className="block text-sm text-ink">{title}</b>{text}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="cat-h">
        <SectionHeading id="cat-h" title="Shop by category" titleBn="ক্যাটাগরি অনুযায়ী কিনুন" href="/products" />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {categories.map((c, k) => {
            const img = rails[k]?.items[0]?.image;
            return (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className={`group relative flex h-28 items-center overflow-hidden rounded-2xl p-4 transition hover:-translate-y-0.5 hover:shadow-md sm:h-32 ${toneClass[c.tone]}`}>
                  <span className="relative z-10 max-w-[60%]">
                    <span className="block text-[13px] font-bold leading-tight text-ink sm:text-sm">{c.name}</span>
                    <span className="mt-1 block font-bn text-xs text-muted" lang="bn">{c.nameBn}</span>
                  </span>
                  {img && (
                    <span className="absolute -right-4 top-1/2 aspect-square w-[42%] max-w-28 -translate-y-1/2 overflow-hidden rounded-2xl shadow-lg transition group-hover:scale-105">
                      <Image src={img} alt="" fill sizes="120px" className="object-cover" unoptimized={img.endsWith('.svg')} />
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="best-h">
        <SectionHeading id="best-h" title="Best sellers for restaurants" titleBn="সবচেয়ে বেশি বিক্রি" href="/products" />
        <ProductRail products={featured.items} label="Best sellers" />
      </section>

      <section aria-label="Offers" className="grid gap-3 md:grid-cols-3">
        {promos.map((p) => (
          <Link key={p.href} href={p.href} className={`group relative flex h-40 overflow-hidden rounded-2xl p-5 ${p.cls}`}>
            <span className="relative z-10 max-w-[60%]">
              <span className="block text-lg font-extrabold leading-tight">{p.title}</span>
              <span className="mt-1 block text-xs opacity-90">{p.text}</span>
              <span className="mt-4 inline-block rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-cocoa-700">Order now</span>
            </span>
            <span className="absolute -bottom-4 -right-4 size-40 rotate-6 overflow-hidden rounded-2xl border-4 border-white/70 shadow-xl transition group-hover:rotate-3">
              <Image src={p.img} alt="" fill sizes="160px" className="object-cover" />
            </span>
          </Link>
        ))}
      </section>

      {categories.map((c, k) =>
        rails[k]?.items.length ? (
          <section key={c.slug} aria-labelledby={`rail-${c.slug}`}>
            <SectionHeading id={`rail-${c.slug}`} title={c.name} titleBn={c.nameBn} href={`/category/${c.slug}`} />
            <ProductRail products={rails[k].items} label={c.name} />
          </section>
        ) : null,
      )}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-chili-500 to-tangerine-500 p-8 text-white sm:p-10">
        <div className="pointer-events-none absolute -right-10 -top-10 size-64 rounded-full bg-primary-500/40 blur-2xl" aria-hidden />
        <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary-200">For restaurants, cafés & cloud kitchens</p>
            <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">Open a business account and get bulk prices</h2>
            <p className="mt-1 font-bn text-primary-100" lang="bn">বিজনেস একাউন্ট খুলুন, পাইকারি দামে কিনুন</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/login" variant="light" size="lg">Create account</ButtonLink>
            <ButtonLink href="tel:+8801700000000" variant="secondary" size="lg">Call sales</ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
