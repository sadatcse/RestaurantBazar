-- RestaurantBazar MySQL schema (MySQL 5.7+/8, MariaDB 10.4+). Safe to run more than once.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL,
  name VARCHAR(120) NOT NULL,
  name_bn VARCHAR(160) NOT NULL DEFAULT '',
  blurb VARCHAR(255) NOT NULL DEFAULT '',
  tone VARCHAR(16) NOT NULL DEFAULT 'cream',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_categories_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(32) NOT NULL PRIMARY KEY,
  slug VARCHAR(160) NOT NULL,
  name VARCHAR(200) NOT NULL,
  name_bn VARCHAR(255) NOT NULL DEFAULT '',
  brand VARCHAR(120) NOT NULL DEFAULT '',
  category_id INT UNSIGNED NOT NULL,
  image VARCHAR(255) NOT NULL,
  summary VARCHAR(255) NOT NULL DEFAULT '',
  description TEXT NOT NULL,
  details JSON NULL,
  tags JSON NULL,
  origin VARCHAR(120) NOT NULL DEFAULT '',
  min_order INT UNSIGNED NOT NULL DEFAULT 1,
  in_stock TINYINT(1) NOT NULL DEFAULT 1,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_products_slug (slug),
  KEY ix_products_category (category_id, is_active),
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Prices are integer poisha (1 BDT = 100 poisha).
CREATE TABLE IF NOT EXISTS product_variants (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id VARCHAR(32) NOT NULL,
  sku VARCHAR(40) NOT NULL,
  label VARCHAR(120) NOT NULL,
  price INT UNSIGNED NOT NULL,
  mrp INT UNSIGNED NULL,
  stock INT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  UNIQUE KEY uq_variants_sku (sku),
  KEY ix_variants_product (product_id),
  CONSTRAINT fk_variants_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_no VARCHAR(24) NOT NULL,
  idempotency_key VARCHAR(64) NOT NULL,
  request_hash CHAR(64) NOT NULL,
  restaurant_name VARCHAR(160) NOT NULL,
  contact_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  area VARCHAR(80) NOT NULL,
  address VARCHAR(500) NOT NULL,
  delivery_slot VARCHAR(40) NOT NULL,
  note VARCHAR(500) NOT NULL DEFAULT '',
  payment_method VARCHAR(20) NOT NULL,
  subtotal INT UNSIGNED NOT NULL,
  delivery_fee INT UNSIGNED NOT NULL,
  total INT UNSIGNED NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_orders_no (order_no),
  UNIQUE KEY uq_orders_idem (idempotency_key),
  KEY ix_orders_phone (phone, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id INT UNSIGNED NOT NULL,
  product_id VARCHAR(32) NOT NULL,
  sku VARCHAR(40) NOT NULL,
  name VARCHAR(255) NOT NULL,
  variant_label VARCHAR(120) NOT NULL,
  qty INT UNSIGNED NOT NULL,
  unit_price INT UNSIGNED NOT NULL,
  line_total INT UNSIGNED NOT NULL,
  KEY ix_items_order (order_id),
  CONSTRAINT fk_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
