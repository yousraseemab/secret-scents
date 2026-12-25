CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  size_ml INTEGER,
  fragrance_notes TEXT,
  image_url TEXT,
  is_featured BOOLEAN DEFAULT FALSE,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  total_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'delivered', 'cancelled')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  price NUMERIC(10,2) NOT NULL
);

INSERT INTO categories (name, description) VALUES
  ('Men', 'Fragrances for men'),
  ('Women', 'Fragrances for women'),
  ('Unisex', 'Fragrances for everyone')
ON CONFLICT (name) DO NOTHING;

INSERT INTO products (name, description, price, stock, size_ml, fragrance_notes, is_featured, category_id) VALUES
  ('Midnight Oud', 'Deep and long lasting oud fragrance', 3499, 20, 50, 'Oud, Amber, Musk', TRUE, 1),
  ('Rose Velvet', 'Soft rose with a sweet warm base', 2999, 25, 50, 'Rose, Vanilla, Sandalwood', TRUE, 2),
  ('Citrus Bloom', 'Fresh citrus for everyday wear', 2499, 30, 50, 'Bergamot, Lemon, White Musk', TRUE, 3),
  ('Amber Noir', 'Rich amber with spicy warmth', 3999, 15, 50, 'Amber, Cinnamon, Tonka', FALSE, 1),
  ('Musk Aura', 'Clean and elegant musk', 2799, 28, 50, 'White Musk, Iris, Cedar', FALSE, 3),
  ('Vanilla Sandal', 'Creamy vanilla and sandalwood', 3199, 18, 50, 'Vanilla, Sandalwood, Coconut', FALSE, 2)
ON CONFLICT DO NOTHING;