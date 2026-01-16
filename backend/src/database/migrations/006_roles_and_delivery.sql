-- Add new roles for cashier and delivery person
INSERT INTO roles (name) VALUES ('cashier') ON CONFLICT DO NOTHING;
INSERT INTO roles (name) VALUES ('delivery_person') ON CONFLICT DO NOTHING;

-- Add address and delivery fields to orders table
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS delivery_address TEXT,
ADD COLUMN IF NOT EXISTS delivery_city VARCHAR(100),
ADD COLUMN IF NOT EXISTS delivery_postal_code VARCHAR(20),
ADD COLUMN IF NOT EXISTS delivery_phone VARCHAR(20),
ADD COLUMN IF NOT EXISTS delivery_instructions TEXT,
ADD COLUMN IF NOT EXISTS delivery_status VARCHAR(50) DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS assigned_to INTEGER REFERENCES users(id),
ADD COLUMN IF NOT EXISTS delivery_photo_url TEXT,
ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMP;

-- Create index for delivery status queries
CREATE INDEX IF NOT EXISTS idx_orders_delivery_status ON orders(delivery_status);
CREATE INDEX IF NOT EXISTS idx_orders_assigned_to ON orders(assigned_to);
