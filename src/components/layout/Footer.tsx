import Image from 'next/image';
import Link from 'next/link';
import { getCategories } from '@/lib/catalog/repository';

export async function Footer() {
  const categories = await getCategories();
  const year = new Date().getFullYear();
  return (
    <footer className="mt-16 bg-cocoa-600 text-primary-100">
      <div className="shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Image src="/brand/footer-logo-dark-straight.png" alt="RestaurantBazar.com" width={240} height={72} className="h-14 w-auto" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-primary-100/80">B2B food supply for Dhaka restaurants, cafés and cloud kitchens — sauces, cheese, oil, spices and packaging at wholesale prices.</p>
          <p className="mt-2 font-bn text-sm text-primary-300" lang="bn">রেস্টুরেন্টের সব বাজার এক জায়গায়</p>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-primary-400">Contact</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li><a href="tel:+8801700000000" className="text-lg font-bold text-white hover:underline">+880 1700-000000</a></li>
            <li className="text-primary-100/80">Sat–Thu, 8 AM – 10 PM</li>
            <li><a href="mailto:hello@restaurantbazar.com" className="hover:underline">hello@restaurantbazar.com</a></li>
            <li className="text-primary-100/80">Dhaka, Bangladesh</li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-primary-400">Categories</h2>
          <ul className="mt-4 grid grid-cols-1 gap-2 text-sm">
            {categories.map((c) => (<li key={c.slug}><Link href={`/category/${c.slug}`} className="text-primary-100/80 hover:text-white">{c.name}</Link></li>))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-primary-400">Company</h2>
          <ul className="mt-4 space-y-2 text-sm text-primary-100/80">
            <li><Link href="/products" className="hover:text-white">All products</Link></li>
            <li><Link href="/offers" className="hover:text-white">Offers</Link></li>
            <li><Link href="/login" className="hover:text-white">Business account</Link></li>
            <li><Link href="/cart" className="hover:text-white">Cart</Link></li>
          </ul>
          <h2 className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-primary-400">We accept</h2>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            {['Cash on delivery', 'bKash', 'Nagad', 'Bank transfer'].map((m) => (
              <li key={m} className="rounded-lg bg-white/10 px-2.5 py-1">{m}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="shell py-4 text-center text-xs text-primary-100/60">© {year} RestaurantBazar.com · Prices shown are demo prices.</p>
      </div>
    </footer>
  );
}
