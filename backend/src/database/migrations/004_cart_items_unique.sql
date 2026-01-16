-- Ensure cart_items supports UPSERT on (cart_id, product_id)
-- 1) Deduplicate existing rows (if any) by summing quantities
-- 2) Add UNIQUE constraint so "ON CONFLICT (cart_id, product_id)" works

-- Step 1: Deduplicate
WITH grouped AS (
  SELECT
    cart_id,
    product_id,
    MIN(id) AS keep_id,
    SUM(quantity) AS total_qty
  FROM cart_items
  GROUP BY cart_id, product_id
),
updated AS (
  UPDATE cart_items ci
  SET quantity = g.total_qty
  FROM grouped g
  WHERE ci.id = g.keep_id
  RETURNING ci.id
)
DELETE FROM cart_items ci
USING grouped g
WHERE ci.cart_id = g.cart_id
  AND ci.product_id = g.product_id
  AND ci.id <> g.keep_id;

-- Step 2: Add constraint (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'cart_items_cart_id_product_id_key'
  ) THEN
    ALTER TABLE cart_items
      ADD CONSTRAINT cart_items_cart_id_product_id_key UNIQUE (cart_id, product_id);
  END IF;
END$$;

