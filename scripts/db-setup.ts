/**
 * Creates/migrates the MySQL tables and loads starter data.
 *
 *   npm run db:setup            (reads .env.local)
 *   npm run db:setup:prod       (reads .env.production, run on the server)
 *
 * Flags:
 *   --seed        overwrite categories, brands and products with src/lib/catalog/seed.ts
 *   --demo-data   also add demo vendors and a demo purchase bill
 *
 * Safe to run again. Orders, customers and ledgers are never deleted.
 */
import { readFileSync } from 'node:fs';
import mysql, { type Connection, type RowDataPacket, type ResultSetHeader } from 'mysql2/promise';
import { categories, products, tierPrice } from '../src/lib/catalog/seed';
import { slugify } from '../src/lib/slug';
import { hashPassword } from '../src/lib/server/password';
import { DEFAULT_SETTINGS } from '../src/lib/settings/defaults';

const need = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'] as const;
const missing = process.env.DATABASE_URL ? [] : need.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Set DATABASE_URL, or these variables: ${missing.join(', ')}`);
  process.exit(1);
}
const FORCE_SEED = process.argv.includes('--seed');
const DEMO_DATA = process.argv.includes('--demo-data');

async function columnExists(conn: Connection, table: string, column: string) {
  const [r] = await conn.query<RowDataPacket[]>('SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?', [table, column]);
  return r.length > 0;
}
async function indexExists(conn: Connection, table: string, index: string) {
  const [r] = await conn.query<RowDataPacket[]>('SELECT 1 FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND INDEX_NAME = ?', [table, index]);
  return r.length > 0;
}

/** Brings databases created by older versions of this app up to the current schema. */
async function migrate(conn: Connection) {
  const add = async (table: string, column: string, ddl: string) => {
    if (!(await columnExists(conn, table, column))) { await conn.query(`ALTER TABLE ${table} ADD COLUMN ${ddl}`); console.log(`  + ${table}.${column}`); }
  };
  const addIndex = async (table: string, index: string, ddl: string) => {
    if (!(await indexExists(conn, table, index))) { await conn.query(`ALTER TABLE ${table} ADD ${ddl}`); console.log(`  + index ${table}.${index}`); }
  };
  await add('categories', 'parent_id', 'parent_id INT UNSIGNED NULL AFTER id');
  await add('categories', 'image', "image VARCHAR(255) NOT NULL DEFAULT '' AFTER blurb");
  await add('categories', 'is_active', 'is_active TINYINT(1) NOT NULL DEFAULT 1 AFTER sort_order');
  await addIndex('categories', 'ix_categories_parent', 'KEY ix_categories_parent (parent_id, sort_order)');

  await add('products', 'brand_id', 'brand_id INT UNSIGNED NULL AFTER name_bn');
  await add('products', 'order_step', 'order_step INT UNSIGNED NOT NULL DEFAULT 1 AFTER min_order');
  await add('products', 'max_order', 'max_order INT UNSIGNED NULL AFTER order_step');
  await add('products', 'track_stock', 'track_stock TINYINT(1) NOT NULL DEFAULT 1 AFTER max_order');
  await add('products', 'low_stock_at', 'low_stock_at INT UNSIGNED NOT NULL DEFAULT 10 AFTER track_stock');
  await addIndex('products', 'ix_products_brand', 'KEY ix_products_brand (brand_id, is_active)');
  if (await columnExists(conn, 'products', 'brand')) {
    // v1 stored the brand as text: turn it into brand rows.
    const [rows] = await conn.query<RowDataPacket[]>("SELECT DISTINCT brand FROM products WHERE brand <> ''");
    for (const r of rows) {
      await conn.query('INSERT IGNORE INTO brands (slug, name, logo) VALUES (?,?,?)', [slugify(r.brand), r.brand, `/brands/${slugify(r.brand)}.svg`]);
      await conn.query('UPDATE products p JOIN brands b ON b.slug = ? SET p.brand_id = b.id WHERE p.brand = ?', [slugify(r.brand), r.brand]);
    }
    await conn.query('ALTER TABLE products DROP COLUMN brand');
    console.log('  ~ products.brand moved to brands table');
  }

  await add('product_variants', 'cost_price', 'cost_price INT UNSIGNED NULL AFTER mrp');
  // v1 had no stock counts: keep those products sellable with stock tracking off until stock is counted.
  const [untracked] = await conn.query<RowDataPacket[]>('SELECT DISTINCT product_id FROM product_variants WHERE stock IS NULL');
  if (untracked.length) {
    await conn.query('UPDATE products SET track_stock = 0 WHERE id IN (?)', [untracked.map((r) => r.product_id)]);
    console.log(`  ~ ${untracked.length} existing products: stock tracking off until you count stock (Admin → Products)`);
  }
  await conn.query('UPDATE product_variants SET stock = 0 WHERE stock IS NULL');
  await conn.query('ALTER TABLE product_variants MODIFY stock INT NOT NULL DEFAULT 0');

  await add('users', 'credit_limit', 'credit_limit INT UNSIGNED NOT NULL DEFAULT 0 AFTER address');
  await add('users', 'must_change_password', 'must_change_password TINYINT(1) NOT NULL DEFAULT 0 AFTER credit_limit');
  await addIndex('users', 'uq_users_email', 'UNIQUE KEY uq_users_email (email)');

  await add('orders', 'user_id', 'user_id INT UNSIGNED NULL AFTER order_no');
  await add('orders', 'admin_note', "admin_note VARCHAR(500) NOT NULL DEFAULT '' AFTER note");
  await add('orders', 'payment_status', "payment_status VARCHAR(12) NOT NULL DEFAULT 'unpaid' AFTER payment_method");
  await add('orders', 'amount_paid', 'amount_paid INT UNSIGNED NOT NULL DEFAULT 0 AFTER payment_status');
  await add('orders', 'assigned_to', 'assigned_to INT UNSIGNED NULL AFTER status');
  await add('orders', 'delivered_at', 'delivered_at DATETIME NULL AFTER assigned_to');
  await addIndex('orders', 'ix_orders_user', 'KEY ix_orders_user (user_id, created_at)');
  await addIndex('orders', 'ix_orders_status', 'KEY ix_orders_status (status, created_at)');
  await addIndex('orders', 'ix_orders_assigned', 'KEY ix_orders_assigned (assigned_to, status)');
  await addIndex('orders', 'ix_orders_created', 'KEY ix_orders_created (created_at)');

  await add('order_items', 'variant_id', 'variant_id INT UNSIGNED NULL AFTER product_id');
  await add('order_items', 'stock_deducted', 'stock_deducted TINYINT(1) NOT NULL DEFAULT 0 AFTER line_total');
  await addIndex('order_items', 'ix_items_product', 'KEY ix_items_product (product_id)');
}

async function seedCatalog(conn: Connection) {
  for (const [i, c] of categories.entries()) {
    await conn.query(
      `INSERT INTO categories (slug, name, name_bn, blurb, tone, sort_order, image) VALUES (?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE name=VALUES(name), name_bn=VALUES(name_bn), blurb=VALUES(blurb), tone=VALUES(tone), sort_order=VALUES(sort_order), image=IF(VALUES(image) <> '', VALUES(image), image)`,
      [c.slug, c.name, c.nameBn, c.blurb, c.tone, i + 1, c.image ?? ''],
    );
  }
  const [crows] = await conn.query<RowDataPacket[]>('SELECT id, slug FROM categories');
  const catId = new Map(crows.map((r) => [r.slug as string, r.id as number]));
  for (const c of categories) await conn.query('UPDATE categories SET parent_id = ? WHERE slug = ?', [c.parent ? catId.get(c.parent) : null, c.slug]);

  const brandNames = [...new Set(products.map((p) => p.brand))];
  for (const [i, b] of brandNames.entries()) {
    await conn.query(
      'INSERT INTO brands (slug, name, logo, sort_order, is_featured) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE name=VALUES(name)',
      [slugify(b), b, `/brands/${slugify(b)}.svg`, i + 1, b.startsWith('RB ') ? 0 : 1],
    );
  }
  const [brows] = await conn.query<RowDataPacket[]>('SELECT id, slug FROM brands');
  const brandId = new Map(brows.map((r) => [r.slug as string, r.id as number]));

  for (const p of products) {
    const cat = catId.get(p.category);
    if (!cat) throw new Error(`Unknown category ${p.category} for ${p.slug}`);
    await conn.query(
      `INSERT INTO products (id, slug, name, name_bn, brand_id, category_id, image, summary, description, details, tags, origin, min_order, order_step, max_order, in_stock, is_featured, is_demo)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE slug=VALUES(slug), name=VALUES(name), name_bn=VALUES(name_bn), brand_id=VALUES(brand_id), category_id=VALUES(category_id),
         image=VALUES(image), summary=VALUES(summary), description=VALUES(description), details=VALUES(details), tags=VALUES(tags), origin=VALUES(origin),
         min_order=VALUES(min_order), order_step=VALUES(order_step), max_order=VALUES(max_order), in_stock=VALUES(in_stock), is_featured=VALUES(is_featured), is_demo=VALUES(is_demo)`,
      [p.id, p.slug, p.name, p.nameBn, brandId.get(slugify(p.brand)), cat, p.image, p.summary, p.description, JSON.stringify(p.details), JSON.stringify(p.tags),
        p.origin, p.minOrder, p.orderStep ?? 1, p.maxOrder ?? null, p.inStock ? 1 : 0, p.featured ? 1 : 0, p.demo ? 1 : 0],
    );
    for (const [i, v] of p.variants.entries()) {
      const opening = p.stock?.[i] ?? 100;
      const [res] = await conn.query<ResultSetHeader>(
        `INSERT INTO product_variants (product_id, sku, label, price, mrp, cost_price, stock, sort_order) VALUES (?,?,?,?,?,?,?,?)
         ON DUPLICATE KEY UPDATE product_id=VALUES(product_id), label=VALUES(label), price=VALUES(price), mrp=VALUES(mrp), sort_order=VALUES(sort_order)`,
        [p.id, v.sku, v.label, v.price, v.mrp ?? null, Math.round(v.price * 0.85), opening, i],
      );
      const [[vr]] = await conn.query<RowDataPacket[]>('SELECT id, stock FROM product_variants WHERE sku = ?', [v.sku]);
      if (res.affectedRows === 1) {
        await conn.query("INSERT INTO inventory_movements (variant_id, change_qty, balance_after, reason, note) VALUES (?,?,?,'adjustment','Opening stock')", [vr.id, opening, opening]);
      }
      await conn.query('DELETE FROM price_tiers WHERE variant_id = ?', [vr.id]);
      for (const [minQty, price] of p.tiers?.[v.sku] ?? []) {
        await conn.query('INSERT INTO price_tiers (variant_id, min_qty, price) VALUES (?,?,?)', [vr.id, minQty, tierPrice(price)]);
      }
    }
  }
  // Categories without their own image use the first product image inside them (or their sub-categories).
  const [cats] = await conn.query<RowDataPacket[]>('SELECT id, parent_id, image FROM categories');
  const [prods] = await conn.query<RowDataPacket[]>('SELECT category_id, image FROM products ORDER BY is_demo, id');
  const firstImage = (id: number): string | undefined =>
    prods.find((p) => p.category_id === id)?.image ?? cats.filter((c) => c.parent_id === id).map((c) => firstImage(c.id)).find(Boolean);
  for (const c of cats) if (!c.image) { const im = firstImage(c.id); if (im) await conn.query('UPDATE categories SET image = ? WHERE id = ?', [im, c.id]); }
}

async function seedSettings(conn: Connection) {
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await conn.query('INSERT IGNORE INTO settings (setting_key, value) VALUES (?,?)', [key, JSON.stringify(value)]);
  }
  const [[a]] = await conn.query<RowDataPacket[]>('SELECT COUNT(*) n FROM delivery_areas');
  if (Number(a.n) === 0) {
    const areas: [string, string, number][] = [
      ['Mohammadpur', 'মোহাম্মদপুর', 60], ['Dhanmondi', 'ধানমন্ডি', 60], ['Lalmatia', 'লালমাটিয়া', 60], ['Shyamoli', 'শ্যামলী', 60], ['Adabor', 'আদাবর', 60],
      ['Mirpur', 'মিরপুর', 80], ['Farmgate', 'ফার্মগেট', 80], ['Tejgaon', 'তেজগাঁও', 80], ['Mohakhali', 'মহাখালী', 80], ['Gulshan', 'গুলশান', 80],
      ['Banani', 'বনানী', 80], ['Baridhara', 'বারিধারা', 80], ['Motijheel', 'মতিঝিল', 80], ['Badda', 'বাড্ডা', 100], ['Rampura', 'রামপুরা', 100],
      ['Banasree', 'বনশ্রী', 100], ['Bashundhara', 'বসুন্ধরা', 100], ['Uttara', 'উত্তরা', 100], ['Old Dhaka', 'পুরান ঢাকা', 100], ['Khilgaon', 'খিলগাঁও', 100],
    ];
    for (const [i, [name, bn, fee]] of areas.entries()) {
      await conn.query('INSERT INTO delivery_areas (name, name_bn, fee, sort_order) VALUES (?,?,?,?)', [name, bn, fee * 100, i + 1]);
    }
    console.log(`  + ${areas.length} delivery areas`);
  }
}

/** Demo accounts, created only when no account of that role exists. Passwords must be changed. */
const DEMO_USERS = [
  { role: 'admin', name: 'Store Admin', restaurant: 'RestaurantBazar', phone: '01700000001', email: 'admin@restaurantbazar.com', password: 'Admin@12345' },
  { role: 'delivery', name: 'Rahim Delivery', restaurant: '', phone: '01700000002', email: 'delivery@restaurantbazar.com', password: 'Delivery@12345' },
  { role: 'customer', name: 'Karim Ahmed', restaurant: 'Demo Kitchen & Café', phone: '01700000003', email: 'customer@restaurantbazar.com', password: 'Customer@12345' },
] as const;

async function seedUsers(conn: Connection) {
  for (const u of DEMO_USERS) {
    const [[r]] = await conn.query<RowDataPacket[]>('SELECT COUNT(*) n FROM users WHERE role = ?', [u.role]);
    if (Number(r.n) > 0) continue;
    await conn.query(
      'INSERT INTO users (role, name, restaurant_name, phone, email, password_hash, area, address, credit_limit, must_change_password) VALUES (?,?,?,?,?,?,?,?,?,?)',
      [u.role, u.name, u.restaurant, u.phone, u.email, await hashPassword(u.password), 'Mohammadpur', 'House 12, Road 3, Mohammadpur, Dhaka', u.role === 'customer' ? 2000000 : 0, u.role === 'customer' ? 0 : 1],
    );
    console.log(`  + demo ${u.role}: ${u.email} / ${u.phone}  password: ${u.password}`);
  }
}

async function seedDemoData(conn: Connection) {
  const [[v]] = await conn.query<RowDataPacket[]>('SELECT COUNT(*) n FROM vendors');
  if (Number(v.n) > 0) return;
  const vendors = [
    ['Nurani Foods Distributor', 'Nurani Food Products', '01811000001', ['p02', 'p14', 'p17', 'p24']],
    ['Karwan Bazar Wholesale', 'Hasan Traders', '01811000002', ['d01', 'd02', 'd04', 'd09', 'd34', 'd35']],
    ['Imported Foods Ltd', 'Imported Foods Ltd', '01811000003', ['p03', 'p05', 'p15', 'p19', 'p23', 'p29', 'p30']],
  ] as const;
  for (const [name, company, phone, pids] of vendors) {
    const [res] = await conn.query<ResultSetHeader>('INSERT INTO vendors (name, company, phone, address) VALUES (?,?,?,?)', [name, company, phone, 'Dhaka']);
    for (const pid of pids) await conn.query('INSERT IGNORE INTO vendor_products (vendor_id, product_id) VALUES (?,?)', [res.insertId, pid]);
  }
  console.log('  + 3 demo vendors (no bills yet — add a purchase from the admin panel)');
}

async function main() {
  const base = { multipleStatements: true, charset: 'utf8mb4' };
  const conn = await mysql.createConnection(
    process.env.DATABASE_URL
      ? { uri: process.env.DATABASE_URL, ...base }
      : { host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 3306), user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, ...base },
  );
  console.log('Connected. Creating and migrating tables…');
  await conn.query(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  await migrate(conn);

  const [[existing]] = await conn.query<RowDataPacket[]>('SELECT COUNT(*) n FROM products');
  if (Number(existing.n) === 0 || FORCE_SEED) {
    await conn.beginTransaction();
    try { await seedCatalog(conn); await conn.commit(); } catch (e) { await conn.rollback(); throw e; }
    console.log(`  + catalog: ${categories.length} categories, ${products.length} products`);
  } else {
    console.log(`  = ${existing.n} products already exist, catalog not changed (use --seed to overwrite from seed.ts)`);
  }
  await seedSettings(conn);
  await seedUsers(conn);
  if (DEMO_DATA) await seedDemoData(conn);
  console.log('Done.');
  await conn.end();
}

main().catch((e) => {
  console.error('Database setup failed:', e.code ?? '', e.message);
  process.exit(1);
});
