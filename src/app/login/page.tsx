import type { Metadata } from 'next';
import Image from 'next/image';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Login', robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="grid overflow-hidden rounded-3xl border border-line/10 bg-surface shadow-sm lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-cocoa-600 to-cocoa-800 p-10 text-white lg:block">
        <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-primary-500/30 blur-3xl" aria-hidden />
        <Image src="/brand/footer-logo-dark-straight.png" alt="RestaurantBazar.com" width={240} height={72} className="relative h-14 w-auto" />
        <h1 className="relative mt-10 text-4xl font-extrabold leading-tight text-white">
          Buy for your kitchen at <span className="bg-gradient-to-r from-primary-400 to-tangerine-400 bg-clip-text text-transparent">wholesale prices</span>
        </h1>
        <p className="relative mt-2 font-bn text-lg text-primary-200" lang="bn">আপনার রেস্টুরেন্টের জন্য পাইকারি বাজার</p>
        <ul className="relative mt-10 space-y-3">
          {['Reorder last week’s list in one tap', 'Monthly statement and credit for verified restaurants', 'Dedicated account manager for bulk orders'].map((t) => (
            <li key={t} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm backdrop-blur">{t}</li>
          ))}
        </ul>
      </div>
      <div className="p-6 sm:p-10"><LoginForm /></div>
    </div>
  );
}
