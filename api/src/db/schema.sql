-- Users (admin auth)
CREATE TABLE IF NOT EXISTS users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  username   TEXT    NOT NULL UNIQUE,
  password   TEXT    NOT NULL,
  created_at TEXT    DEFAULT (datetime('now'))
);

-- Store Settings (one row, id=1)
CREATE TABLE IF NOT EXISTS store_settings (
  id            INTEGER PRIMARY KEY DEFAULT 1,
  store_name    TEXT    NOT NULL DEFAULT 'My Store',
  logo_url      TEXT,
  theme_config  TEXT    NOT NULL DEFAULT '{"primary_color": "#3b82f6", "secondary_color": "#10b981", "layout_style": "modern"}',
  contact_info  TEXT    DEFAULT '{}',
  webhook_url   TEXT,
  updated_at    TEXT    DEFAULT (datetime('now'))
);

-- Categories
CREATE TABLE IF NOT EXISTS categories (
  id   INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE
);

-- Items (hybrid: product OR service)
CREATE TABLE IF NOT EXISTS items (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT    NOT NULL,
  description TEXT,
  price       REAL    NOT NULL DEFAULT 0,
  type        TEXT    NOT NULL CHECK(type IN ('product','service')),
  meta_data   TEXT    DEFAULT '{}',
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  image_url   TEXT,
  is_active   INTEGER DEFAULT 1,
  created_at  TEXT    DEFAULT (datetime('now'))
);

-- Orders (purchase OR service_request)
CREATE TABLE IF NOT EXISTS orders (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_details TEXT    NOT NULL DEFAULT '{}',
  total_amount     REAL    DEFAULT 0,
  status           TEXT    DEFAULT 'pending',
  items            TEXT    NOT NULL DEFAULT '[]',
  order_type       TEXT    NOT NULL CHECK(order_type IN ('purchase','service_request')),
  notes            TEXT,
  created_at       TEXT    DEFAULT (datetime('now'))
);

-- Seed default admin
INSERT OR IGNORE INTO users (username, password) VALUES ('admin', 'placeholder_for_PBKDF2_hash');
INSERT OR IGNORE INTO store_settings (id, store_name) VALUES (1, 'My Store');
