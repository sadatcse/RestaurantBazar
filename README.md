# RestaurantBazar

B2B food-supply e-commerce for Dhaka restaurants — built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS 3**, **zod**, **zustand** and **MySQL** (Hostinger).

The site runs **without a database** on the built-in demo catalog (50 products: 30 real items from the stock photos + 20 placeholder "RB Select" demo items). When the `DB_*` variables are set, the same pages read from MySQL and orders are saved.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in DB_* (or leave empty for demo mode)
npm run dev                  # http://localhost:3000
```

## Connect the database (MySQL)

1. Put the database details in `.env.local` (never commit this file):

   ```env
   DB_HOST=srv1639.hstgr.io
   DB_PORT=3306
   DB_NAME=u523421670_bazar
   DB_USER=u523421670_bazar
   DB_PASSWORD="your-password"
   ```

2. Create the tables and load the catalog:

   ```bash
   npm run db:setup
   ```

   This runs `db/schema.sql` (tables: `categories`, `products`, `product_variants`, `orders`, `order_items`) and upserts everything in `src/lib/catalog/seed.ts`. It is safe to run again; orders are never touched.
   You can also import `db/schema.sql` from phpMyAdmin.

3. Restart the app. `GET /api/health` returns `{"database":"connected"}` when it works.

## Production (Hostinger, database on the same server)

In production the app and MySQL run on the same server, so the database host is `localhost`.

1. On the server, copy `.env.production.example` to `.env.production` and fill it in:

   ```env
   NEXT_PUBLIC_SITE_URL=https://restaurantbazar.com
   DATABASE_URL=mysql://u523421670_bazar:YOUR_PASSWORD@localhost:3306/u523421670_bazar
   ```

   URL-encode special characters in the password (`;` → `%3B`, `@` → `%40`, `#` → `%23`). `.env.production` is gitignored, so it never goes to GitHub — upload it to the server or set the same variables in the hosting panel.

2. `npm run db:setup:prod` (first time only), then `npm run build` and `npm start`.

`DATABASE_URL` wins over the separate `DB_*` values. Note: Next.js loads `.env.production` for `next build` / `next start`, so a local production build will also try `localhost`.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint` · `npm run typecheck` | ESLint · TypeScript |
| `npm run db:setup` | Create MySQL tables + load catalog (uses `.env.local`) |
| `npm run db:setup:prod` | Same, using `.env.production` (run on the server) |
| `npm run images:demo` | Regenerate the SVG images for demo products |

## Project structure

```
src/
  app/                  routes: /, /products, /category/[slug], /product/[slug], /search, /offers,
                        /cart, /checkout, /login, /api/products, /api/orders, /api/health
  components/
    ui/                 Button, Logo, icons, SectionHeading, ThemeToggle
    layout/             Header, Sidebar (categories), Footer, SearchBar, MobileMenu
    product/            ProductCard, ProductRail, ProductGrid, BuyBox, QtyStepper
    cart/               CartDrawer, CartButton, FloatingCart, CartLines, OrderSummary
    modals/             Drawer (native <dialog>)
    home/               HeroCarousel
  features/
    cart/               zustand cart store (persisted in localStorage)
    checkout/           zod schema shared by the checkout form and the orders API
  lib/
    catalog/            types, seed data (demo prices), repository (MySQL or seed)
    server/             env validation, MySQL pool, error handling
db/schema.sql           MySQL schema
public/products/        product photos (edited) + demo SVGs
public/brand/           logos from the brand kit
```

## Notes

- **Prices are demo prices** (BDT, stored as integer poisha). Update them in `seed.ts` (then `npm run db:setup`) or directly in MySQL.
- Orders: the server re-prices every line from the catalog, requires an `Idempotency-Key` header, and the `orders.idempotency_key` unique index prevents duplicate orders on double-click or retry.
- Product photos were cropped (caption removed), colour-corrected, placed on a square canvas and marked with the RestaurantBazar icon.
- Brand: Yellow `#FFC628`, Red `#E0301E`, Brown `#4E1608`, Orange `#FF9F1C`, Green `#3FA34D`; fonts Poppins + Hind Siliguri (self-hosted via `@fontsource`).
- Light and dark theme (toggle in the header).

## Next steps

- Admin panel for products, prices and orders.
- Real login (SMS OTP) and business accounts.
- Rate limiting on `/api/orders` (e.g. Upstash/Redis) before going public.
