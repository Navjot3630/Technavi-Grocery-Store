const pool = require("../../database");

module.exports = {
  // Get all orders for cashier/admin (all orders)
  getAllOrdersForCashier: async (limit = 50, offset = 0) => {
    const ordersResult = await pool.query(
      `SELECT o.*, u.email as customer_email
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    const orders = ordersResult.rows;

    for (let order of orders) {
      const items = await pool.query(
        `SELECT oi.id, oi.product_id, oi.quantity, oi.price, p.name, p.image_url
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = $1`,
        [order.id]
      );
      order.items = items.rows;
    }

    return orders;
  },

  // Get orders assigned to delivery person
  getOrdersForDelivery: async (delivery_person_id) => {
    const ordersResult = await pool.query(
      `SELECT o.*, u.email as customer_email
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       WHERE o.assigned_to = $1 AND o.delivery_status != 'delivered'
       ORDER BY o.created_at ASC`,
      [delivery_person_id]
    );
    const orders = ordersResult.rows;

    for (let order of orders) {
      const items = await pool.query(
        `SELECT oi.id, oi.product_id, oi.quantity, oi.price, p.name, p.image_url
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = $1`,
        [order.id]
      );
      order.items = items.rows;
    }

    return orders;
  },

  // Get all pending/ready orders for assignment
  getPendingDeliveryOrders: async () => {
    const ordersResult = await pool.query(
      `SELECT o.*, u.email as customer_email
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       WHERE o.payment_status = 'paid' 
         AND o.delivery_status IN ('pending', 'ready')
         AND o.assigned_to IS NULL
       ORDER BY o.created_at ASC`
    );
    const orders = ordersResult.rows;

    for (let order of orders) {
      const items = await pool.query(
        `SELECT oi.id, oi.product_id, oi.quantity, oi.price, p.name, p.image_url
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = $1`,
        [order.id]
      );
      order.items = items.rows;
    }

    return orders;
  },

  // Assign order to delivery person (only if not already assigned)
  assignOrder: async (order_id, delivery_person_id) => {
    // Use a transaction to ensure atomicity
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      // Check if order is already assigned
      const checkResult = await client.query(
        'SELECT assigned_to FROM orders WHERE id = $1',
        [order_id]
      );
      
      if (checkResult.rows[0]?.assigned_to) {
        await client.query('ROLLBACK');
        return null; // Already assigned
      }
      
      // Assign the order
      const result = await client.query(
        `UPDATE orders 
         SET assigned_to = $1, delivery_status = 'assigned'
         WHERE id = $2 AND assigned_to IS NULL
         RETURNING *`,
        [delivery_person_id, order_id]
      );
      
      await client.query('COMMIT');
      return result.rows[0] || null;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  // Update delivery status
  updateDeliveryStatus: async (order_id, status) => {
    const result = await pool.query(
      `UPDATE orders 
       SET delivery_status = $1
       WHERE id = $2
       RETURNING *`,
      [status, order_id]
    );
    return result.rows[0];
  },

  // Mark order as delivered with photo
  markAsDelivered: async (order_id, photo_url) => {
    const result = await pool.query(
      `UPDATE orders 
       SET delivery_status = 'delivered', 
           delivery_photo_url = $1,
           delivered_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [photo_url, order_id]
    );
    return result.rows[0];
  },
};
