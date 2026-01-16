const pool = require("../../database");
const queries = require("./order.model");

module.exports = {
  // Create a new order
  createOrder: async (user_id, total, addressData = {}) => {
    const {
      delivery_address = null,
      delivery_city = null,
      delivery_postal_code = null,
      delivery_phone = null,
      delivery_instructions = null,
    } = addressData;
    
    const result = await pool.query(queries.createOrder, [
      user_id,
      total,
      delivery_address,
      delivery_city,
      delivery_postal_code,
      delivery_phone,
      delivery_instructions,
    ]);
    return result.rows[0];
  },

  // Create a new order item
  createOrderItem: async (order_id, product_id, quantity, price) => {
    const result = await pool.query(queries.createOrderItem, [
      order_id,
      product_id,
      quantity,
      price
    ]);
    return result.rows[0];
  },

  // Get all items for a specific order
  getOrderItems: async (order_id) => {
    const result = await pool.query(queries.getOrderItems, [order_id]);
    return result.rows;
  },

  // Get order by ID
  getOrderById: async (order_id) => {
    const result = await pool.query(queries.getOrderById, [order_id]);
    return result.rows[0];
  },

  // Update payment status
  updatePaymentStatus: async (order_id, status) =>
    (await pool.query(
      "UPDATE orders SET payment_status=$1 WHERE id=$2 RETURNING *",
      [status, order_id]
    )).rows[0],

  // Update order status (e.g., pending, shipped, delivered)
  updateOrderStatus: async (order_id, status) =>
    (await pool.query(
      "UPDATE orders SET status=$1 WHERE id=$2 RETURNING *",
      [status, order_id]
    )).rows[0],

  // Get all orders for a specific user, filtered to only include orders with items
  // Supports optional pagination: limit and offset
  getOrdersByUser: async (user_id, limit = 20, offset = 0) => {
    const ordersResult = await pool.query(
      "SELECT * FROM orders WHERE user_id=$1 ORDER BY created_at DESC LIMIT $2 OFFSET $3",
      [user_id, limit, offset]
    );
    const orders = ordersResult.rows;

    const filteredOrders = [];

    for (let order of orders) {
      const items = await pool.query(
        `SELECT oi.id, oi.product_id, oi.quantity, oi.price, p.name
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id=$1`,
        [order.id]
      );
      if (items.rows.length > 0) {
        order.items = items.rows;
        filteredOrders.push(order);
      }
    }

    return filteredOrders;
  },

  // Admin view: get all orders across all users
  getAllOrders: async (limit = 50, offset = 0) => {
    const ordersResult = await pool.query(
      "SELECT * FROM orders ORDER BY created_at DESC LIMIT $1 OFFSET $2",
      [limit, offset]
    );
    const orders = ordersResult.rows;

    for (let order of orders) {
      const items = await pool.query(
        `SELECT oi.id, oi.product_id, oi.quantity, oi.price, p.name
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id=$1`,
        [order.id]
      );
      order.items = items.rows;
    }

    return orders;
  }
};
