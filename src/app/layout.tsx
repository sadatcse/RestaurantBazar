import type { Metadata, Viewport } from 'next';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import '@fontsource/hind-siliguri/bengali-400.css';
import '@fontsource/hind-siliguri/bengali-600.css';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { FloatingCart } from '@/components/cart/FloatingCart';
import { themeScript } from '@/components/ui/ThemeToggle';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://restaurantbazar.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'RestaurantBazar.com — B2B Food Supply for Dhaka Restaurants', template: '%s | RestaurantBazar.com' },
  description: 'Order sauces, cheese, oil, spices, canned food and packaging for your restaurant at wholesale prices. Fast delivery across Dhaka.',
  icons: { icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/favicon.svg', type: 'image/svg+xml' }], apple: '/apple-touch-icon.png' },
  manifest: '/site.webmanifest',
  openGraph: { title: 'RestaurantBazar.com', description: 'B2B Food Supply for Dhaka Restaurants', images: ['/og-image.png'], url: siteUrl, type: 'website' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#FFC628' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main" className="sr-only z-50 rounded-xl bg-chili-500 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to main content</a>
        <Header />
        <div className="shell flex gap-6">
          <Sidebar />
          <main id="main" tabIndex={-1} className="min-w-0 flex-1 py-5 pb-24 focus:outline-none lg:pb-5">{children}</main>
        </div>
        <Footer />
        <CartDrawer />
        <FloatingCart />
      </body>
    </html>
  );
}
