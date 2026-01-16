module.exports = {
  // Insert a new order
  createOrder: `
    INSERT INTO orders (user_id, total, status, payment_status, delivery_address, delivery_city, delivery_postal_code, delivery_phone, delivery_instructions)
    VALUES ($1, $2, 'pending', 'unpaid', $3, $4, $5, $6, $7)
    RETURNING *
  `,

  // Insert an order item
  createOrderItem: `
    INSERT INTO order_items (order_id, product_id, quantity, price)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `,

  // Get all items for an order
  getOrderItems: `
    SELECT oi.id, oi.product_id, oi.quantity, oi.price, p.name
    FROM order_items oi
    JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = $1
  `,

  // Get an order by ID with customer info
  getOrderById: `
    SELECT o.*, u.email as customer_email
    FROM orders o
    LEFT JOIN users u ON o.user_id = u.id
    WHERE o.id = $1
  `
};
