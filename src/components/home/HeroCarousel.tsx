'use client';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import { CheckIcon } from '@/components/ui/icons';

const slides = [
  {
    eyebrow: 'Restaurant supply · Dhaka',
    title: ['Your kitchen’s', 'whole bazar,', 'one order.'],
    bn: 'রেস্টুরেন্টের সব বাজার এক জায়গায়',
    text: 'Sauces, cheese, oil, spices and packaging at wholesale prices — delivered to your restaurant.',
    cta: { href: '/products', label: 'Shop now' },
    bg: 'bg-primary-500',
    ink: 'text-cocoa-700',
    imgs: ['/products/p14.webp', '/products/p07.webp', '/products/p04.webp'],
  },
  {
    eyebrow: 'Pizza & fast food',
    title: ['Cheese, sauce', 'and toppings', 'for every pizza.'],
    bn: 'পিজা ও ফাস্ট ফুডের সব উপকরণ',
    text: 'Mozzarella, burger slices, pizza sauce, jalapeño and mushroom in catering packs.',
    cta: { href: '/category/dairy-cheese', label: 'Shop cheese' },
    bg: 'bg-cocoa-600',
    ink: 'text-white',
    imgs: ['/products/p30.webp', '/products/p06.webp', '/products/p15.webp'],
  },
  {
    eyebrow: 'Chinese & Thai kitchen',
    title: ['Soy, oyster', 'and fish sauce', 'in bulk.'],
    bn: 'চাইনিজ ও থাই রান্নার সস',
    text: 'Kikkoman, Maggi, oyster and fish sauce — local and imported bottles side by side.',
    cta: { href: '/category/sauces-condiments', label: 'Shop sauces' },
    bg: 'bg-chili-500',
    ink: 'text-white',
    imgs: ['/products/p23.webp', '/products/p21.webp', '/products/p20.webp'],
  },
];

export function HeroCarousel({ phone }: { phone: string }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [paused]);
  const s = slides[i];

  return (
    <section aria-roledescription="carousel" aria-label="Highlights" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      className={`relative overflow-hidden rounded-3xl ${s.bg} transition-colors duration-500`}>
      <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-white/15 blur-2xl" aria-hidden />
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:18px_18px]" aria-hidden />
      <div key={i} className="relative grid items-center gap-6 p-6 pb-12 sm:p-10 sm:pb-12 md:grid-cols-[1.1fr_1fr] lg:min-h-[360px]">
        <div className={`animate-fade-up ${s.ink}`}>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em]">
            <span className="size-2 animate-pulse rounded-full bg-leaf-500" aria-hidden /> {s.eyebrow}
          </p>
          <h1 className="mt-4 text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-4xl xl:text-5xl" style={{ color: 'inherit' }}>
            {s.title.map((t, k) => (<span key={k} className="block">{t}</span>))}
          </h1>
          <p className="mt-2 font-bn text-lg font-semibold opacity-90" lang="bn">{s.bn}</p>
          <p className="mt-3 max-w-md text-sm opacity-90 sm:text-base">{s.text}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={s.cta.href} variant={s.bg === 'bg-chili-500' ? 'light' : 'primary'} size="lg">{s.cta.label}</ButtonLink>
            <ButtonLink href={`tel:${phone.replace(/[^\d+]/g, '')}`} variant={s.bg === 'bg-primary-500' ? 'secondary' : 'light'} size="lg">Call for bulk price</ButtonLink>
          </div>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold opacity-90">
            {['Wholesale prices', 'Cash on delivery', 'Same / next-day delivery'].map((t) => (
              <li key={t} className="flex items-center gap-1"><CheckIcon width={14} height={14} /> {t}</li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto hidden h-72 w-full max-w-md sm:block">
          {s.imgs.map((src, k) => (
            <div key={src}
              className={`absolute overflow-hidden rounded-2xl border-4 border-white shadow-2xl ${['left-0 top-6 w-44 -rotate-6', 'left-1/3 top-0 z-10 w-52 rotate-2', 'right-0 top-14 w-44 rotate-6'][k]} aspect-square`}>
              <Image src={src} alt="" fill sizes="220px" className="object-cover" priority={i === 0} />
            </div>
          ))}
        </div>
      </div>
      <div className="absolute bottom-4 left-6 flex gap-2 sm:left-10" role="tablist" aria-label="Choose slide">
        {slides.map((_, k) => (
          <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={`Slide ${k + 1}`} onClick={() => setI(k)}
            className={`h-2 rounded-full transition-all ${k === i ? 'w-8 bg-white' : 'w-2 bg-white/50'}`} />
        ))}
      </div>
    </section>
  );
}
