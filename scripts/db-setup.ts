/**
 * Creates the MySQL tables and loads the catalog from src/lib/catalog/seed.ts.
 * Run:  npm run db:setup        (reads .env.local)
 *       npm run db:setup:prod   (reads .env.production, run on the server)
 * Safe to run again: categories/products/variants are upserted, orders are never touched.
 */
import { readFileSync } from 'node:fs';
import mysql from 'mysql2/promise';
import { categories, products } from '../src/lib/catalog/seed';

const need = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'] as const;
const missing = process.env.DATABASE_URL ? [] : need.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Set DATABASE_URL, or these variables: ${missing.join(', ')}`);
  process.exit(1);
}

async function main() {
  const conn = await mysql.createConnection(
    process.env.DATABASE_URL
      ? { uri: process.env.DATABASE_URL, multipleStatements: true, charset: 'utf8mb4' }
      : {
          host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 3306), user: process.env.DB_USER,
          password: process.env.DB_PASSWORD, database: process.env.DB_NAME, multipleStatements: true, charset: 'utf8mb4',
        },
  );
  console.log('Connected. Creating tables…');
  await conn.query(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));

  await conn.beginTransaction();
  try {
    for (const c of categories) {
      await conn.query(
        `INSERT INTO categories (slug, name, name_bn, blurb, tone, sort_order) VALUES (?,?,?,?,?,?)
         ON DUPLICATE KEY UPDATE name=VALUES(name), name_bn=VALUES(name_bn), blurb=VALUES(blurb), tone=VALUES(tone), sort_order=VALUES(sort_order)`,
        [c.slug, c.name, c.nameBn, c.blurb, c.tone, c.sortOrder],
      );
    }
    const [rows] = await conn.query<mysql.RowDataPacket[]>('SELECT id, slug FROM categories');
    const catId = new Map(rows.map((r) => [r.slug as string, r.id as number]));

    for (const p of products) {
      await conn.query(
        `INSERT INTO products (id, slug, name, name_bn, brand, category_id, image, summary, description, details, tags, origin, min_order, in_stock, is_featured, is_demo)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
         ON DUPLICATE KEY UPDATE slug=VALUES(slug), name=VALUES(name), name_bn=VALUES(name_bn), brand=VALUES(brand), category_id=VALUES(category_id),
           image=VALUES(image), summary=VALUES(summary), description=VALUES(description), details=VALUES(details), tags=VALUES(tags),
           origin=VALUES(origin), min_order=VALUES(min_order), in_stock=VALUES(in_stock), is_featured=VALUES(is_featured), is_demo=VALUES(is_demo)`,
        [p.id, p.slug, p.name, p.nameBn, p.brand, catId.get(p.category), p.image, p.summary, p.description,
          JSON.stringify(p.details), JSON.stringify(p.tags), p.origin, p.minOrder, p.inStock ? 1 : 0, p.featured ? 1 : 0, p.demo ? 1 : 0],
      );
      for (const [i, v] of p.variants.entries()) {
        await conn.query(
          `INSERT INTO product_variants (product_id, sku, label, price, mrp, sort_order) VALUES (?,?,?,?,?,?)
           ON DUPLICATE KEY UPDATE product_id=VALUES(product_id), label=VALUES(label), price=VALUES(price), mrp=VALUES(mrp), sort_order=VALUES(sort_order)`,
          [p.id, v.sku, v.label, v.price, v.mrp ?? null, i],
        );
      }
    }
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  }
  const [[count]] = await conn.query<mysql.RowDataPacket[]>('SELECT COUNT(*) n FROM products');
  console.log(`Done. ${categories.length} categories, ${count.n} products in the database.`);
  await conn.end();
}

main().catch((e) => {
  console.error('Database setup failed:', e.code ?? '', e.message);
  process.exit(1);
});
