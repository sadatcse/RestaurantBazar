import type { Metadata, Viewport } from 'next';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import '@fontsource/hind-siliguri/bengali-400.css';
import '@fontsource/hind-siliguri/bengali-600.css';
import './globals.css';
import { themeScript } from '@/components/ui/ThemeToggle';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://restaurantbazar.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'RestaurantBazar.com — Wholesale Food Supply for Dhaka Restaurants', template: '%s | RestaurantBazar.com' },
  description: 'Order sauces, cheese, oil, rice, spices, frozen food and packaging for your restaurant at wholesale prices. Bulk discounts and fast delivery across Dhaka.',
  applicationName: 'RestaurantBazar',
  category: 'shopping',
  formatDetection: { telephone: true },
  alternates: { canonical: '/' },
  icons: { icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/favicon.svg', type: 'image/svg+xml' }], apple: '/apple-touch-icon.png' },
  manifest: '/site.webmanifest',
  openGraph: { siteName: 'RestaurantBazar.com', title: 'RestaurantBazar.com', description: 'Wholesale food supply for Dhaka restaurants', images: [{ url: '/og-image.png', width: 1200, height: 630 }], url: siteUrl, type: 'website', locale: 'en_BD', alternateLocale: ['bn_BD'] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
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
        {children}
      </body>
    </html>
  );
}
