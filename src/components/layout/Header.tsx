import Link from 'next/link';
import { Suspense } from 'react';
import { formatTk } from '@/lib/money';
import { getCategoryTree } from '@/lib/catalog/repository';
import { getPublicSettings } from '@/lib/server/settings';
import { Logo } from '@/components/ui/Logo';
import { PinIcon } from '@/components/ui/icons';
import { AccountLink } from './AccountLink';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { CartButton } from '@/components/cart/CartButton';
import { SearchBar } from './SearchBar';
import { MobileMenu } from './MobileMenu';

export async function Header() {
  const [categories, settings] = await Promise.all([getCategoryTree(), getPublicSettings()]);
  return (
    <header className="sticky top-0 z-40 border-b border-line/10 bg-canvas/90 backdrop-blur-md">
      <div className="bg-cocoa-600 text-[12px] text-primary-200">
        <div className="shell flex h-8 items-center justify-between gap-4">
          <p className="truncate"><span className="font-semibold text-primary-400">B2B food supply</span> for Dhaka restaurants · <span className="font-bn" lang="bn">রেস্টুরেন্টের সব বাজার এক জায়গায়</span></p>
          <p className="hidden shrink-0 items-center gap-4 sm:flex">
            <Link href="/track-order" className="hover:text-white hover:underline">Track order</Link>
            <span>Free delivery over {formatTk(settings.delivery.freeDeliveryFrom)}</span>
          </p>
        </div>
      </div>
      <div className="shell flex h-16 items-center gap-2 md:h-[72px] md:gap-4">
        <MobileMenu categories={categories} phone={settings.store.phone} />
        <Logo />
        <button type="button" className="hidden items-center gap-2 rounded-xl px-3 py-2 text-left text-xs hover:bg-surface-2 xl:flex" aria-label="Delivery area: Dhaka">
          <PinIcon className="text-chili-500" />
          <span><span className="block text-muted">Deliver to</span><b className="text-sm text-ink">Dhaka City</b></span>
        </button>
        <Suspense fallback={<div className="hidden h-11 flex-1 rounded-xl bg-surface-2 md:block" />}>
          <SearchBar className="hidden flex-1 md:block" />
        </Suspense>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <ThemeToggle className="hidden lg:grid" />
          <AccountLink className="hidden sm:inline-flex" />
          <CartButton />
        </div>
      </div>
      <div className="shell pb-3 md:hidden">
        <Suspense fallback={<div className="h-11 rounded-xl bg-surface-2" />}><SearchBar /></Suspense>
      </div>
    </header>
  );
}
