import Image from 'next/image';
import Link from 'next/link';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex shrink-0 items-center ${className}`} aria-label="RestaurantBazar home">
      <Image src="/brand/header-logo-straight.svg" alt="RestaurantBazar.com" width={200} height={60} priority unoptimized className="h-10 w-auto sm:h-12" />
    </Link>
  );
}
