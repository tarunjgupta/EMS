-- ============================================================
-- Event Management System — PostgreSQL Schema (Neon-compatible)
-- PostgreSQL 15+ | UTF-8
-- ============================================================

CREATE DATABASE ems_db;

-- Connect to ems_db before running the rest
-- \c ems_db

-- ============================================================
-- 1. ADMINS
-- ============================================================
CREATE TABLE IF NOT EXISTS admins (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  email       VARCHAR(150)  NOT NULL UNIQUE,
  password    VARCHAR(255)  NOT NULL,
  role        VARCHAR(20)   NOT NULL DEFAULT 'admin',
  is_active   BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================
-- 2. CATEGORIES
-- ============================================================
CREATE TABLE IF NOT EXISTS categories (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL UNIQUE,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================
-- 3. USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  email       VARCHAR(150)  NOT NULL UNIQUE,
  password    VARCHAR(255)  NOT NULL,
  is_active   BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================
-- 4. MEMBERSHIPS  (created before vendors so FK can reference)
-- ============================================================
CREATE TABLE IF NOT EXISTS memberships (
  id                  SERIAL PRIMARY KEY,
  membership_number   VARCHAR(50)   NOT NULL UNIQUE,
  vendor_id           INTEGER       NULL,
  duration            VARCHAR(20)   NOT NULL DEFAULT '6 months'
                      CHECK (duration IN ('6 months', '1 year', '2 years')),
  start_date          DATE          NOT NULL,
  end_date            DATE          NOT NULL,
  is_active           BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_memberships_vendor ON memberships(vendor_id);
CREATE INDEX IF NOT EXISTS idx_memberships_end_date ON memberships(end_date);


-- ============================================================
-- 5. VENDORS
-- ============================================================
CREATE TABLE IF NOT EXISTS vendors (
  id              SERIAL PRIMARY KEY,
  name            VARCHAR(100)   NOT NULL,
  email           VARCHAR(150)   NOT NULL UNIQUE,
  password        VARCHAR(255)   NOT NULL,
  category_id     INTEGER        NULL REFERENCES categories(id) ON DELETE SET NULL ON UPDATE CASCADE,
  membership_id   INTEGER        NULL REFERENCES memberships(id) ON DELETE SET NULL ON UPDATE CASCADE,
  contact_details VARCHAR(255)   NULL,
  is_active       BOOLEAN        NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_vendors_category ON vendors(category_id);
CREATE INDEX IF NOT EXISTS idx_vendors_membership ON vendors(membership_id);

-- Back-reference: memberships → vendors
ALTER TABLE memberships
  ADD CONSTRAINT fk_memberships_vendor FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE ON UPDATE CASCADE;


-- ============================================================
-- 6. PRODUCTS
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
  id          SERIAL PRIMARY KEY,
  vendor_id   INTEGER        NOT NULL REFERENCES vendors(id) ON DELETE CASCADE ON UPDATE CASCADE,
  name        VARCHAR(200)   NOT NULL,
  price       DECIMAL(12,2)  NOT NULL CHECK (price > 0),
  image_path  VARCHAR(500)   NULL,
  status      VARCHAR(20)    NOT NULL DEFAULT 'Available'
              CHECK (status IN ('Available', 'Unavailable')),
  created_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_products_vendor ON products(vendor_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_vendor_status ON products(vendor_id, status);


-- ============================================================
-- 7. CART  (unique per user+product to prevent duplicates)
-- ============================================================
CREATE TABLE IF NOT EXISTS cart (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER        NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  product_id  INTEGER        NOT NULL REFERENCES products(id) ON DELETE CASCADE ON UPDATE CASCADE,
  quantity    INTEGER        NOT NULL DEFAULT 1 CHECK (quantity > 0),
  total_price DECIMAL(12,2)  NOT NULL CHECK (total_price >= 0),
  created_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,

  UNIQUE(user_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_cart_user ON cart(user_id);


-- ============================================================
-- 8. ORDERS
-- ============================================================
CREATE TABLE IF NOT EXISTS orders (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER        NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  vendor_id       INTEGER        NOT NULL REFERENCES vendors(id) ON DELETE CASCADE ON UPDATE CASCADE,
  total_amount    DECIMAL(12,2)  NOT NULL CHECK (total_amount >= 0),
  order_status    VARCHAR(30)    NOT NULL DEFAULT 'Received'
                  CHECK (order_status IN ('Received', 'Ready for Shipping', 'Out For Delivery', 'Delivered', 'Cancelled')),
  address         VARCHAR(500)   NOT NULL,
  city            VARCHAR(100)   NOT NULL,
  state           VARCHAR(100)   NOT NULL,
  pin_code        CHAR(6)        NOT NULL,
  phone           VARCHAR(15)    NOT NULL,
  payment_method  VARCHAR(10)    NOT NULL CHECK (payment_method IN ('Cash', 'UPI')),
  created_at      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_vendor ON orders(vendor_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_user_status ON orders(user_id, order_status);
CREATE INDEX IF NOT EXISTS idx_orders_vendor_status ON orders(vendor_id, order_status);


-- ============================================================
-- 9. ORDER ITEMS  (tracks which products were in each order)
-- ============================================================
CREATE TABLE IF NOT EXISTS order_items (
  id          SERIAL PRIMARY KEY,
  order_id    INTEGER        NOT NULL REFERENCES orders(id) ON DELETE CASCADE ON UPDATE CASCADE,
  product_id  INTEGER        NOT NULL REFERENCES products(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  quantity    INTEGER        NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price  DECIMAL(12,2)  NOT NULL CHECK (unit_price >= 0),
  total_price DECIMAL(12,2)  NOT NULL CHECK (total_price >= 0),
  created_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id);


-- ============================================================
-- 10. TRANSACTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS transactions (
  id               SERIAL PRIMARY KEY,
  order_id         INTEGER        NOT NULL REFERENCES orders(id) ON DELETE CASCADE ON UPDATE CASCADE,
  amount           DECIMAL(12,2)  NOT NULL CHECK (amount >= 0),
  payment_status   VARCHAR(20)    NOT NULL DEFAULT 'Completed'
                   CHECK (payment_status IN ('Pending', 'Completed', 'Failed', 'Refunded')),
  payment_method   VARCHAR(10)    NOT NULL CHECK (payment_method IN ('Cash', 'UPI')),
  transaction_date TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_transactions_order ON transactions(order_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(payment_status);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date);


-- ============================================================
-- 11. GUEST LIST
-- ============================================================
CREATE TABLE IF NOT EXISTS guest_list (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER       NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  guest_name    VARCHAR(100)  NOT NULL,
  guest_contact VARCHAR(15)   NOT NULL,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_guest_list_user ON guest_list(user_id);


-- ============================================================
-- SEED DATA
-- ============================================================

-- Default categories
INSERT INTO categories (name) VALUES
  ('Catering'), ('Florist'), ('Decoration'), ('Lighting');

-- Default admin  (password: admin123 — bcrypt hash)
INSERT INTO admins (name, email, password, role) VALUES
  ('Admin', 'admin@ems.com', '$2b$10$8K1p/a0dL1LXMw0HXfr5gOaGOaPzQPTvFnRaGN.F6gfm0sCVqnTzK', 'admin');
