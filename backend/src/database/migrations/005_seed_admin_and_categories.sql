-- Seed default product categories (idempotent)
INSERT INTO categories (name, created_at) VALUES
  ('Fruits', NOW()),
  ('Vegetables', NOW()),
  ('Dairy', NOW()),
  ('Bakery', NOW()),
  ('Beverages', NOW()),
  ('Snacks', NOW()),
  ('Frozen Foods', NOW()),
  ('Meat & Seafood', NOW()),
  ('Pantry Essentials', NOW()),
  ('Household & Cleaning', NOW())
ON CONFLICT (name) DO NOTHING;


