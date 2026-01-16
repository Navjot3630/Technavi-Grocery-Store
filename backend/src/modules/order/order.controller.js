const orderService = require("./order.service");
const orderRepo = require("./order.repository");

module.exports = {
  // Create order from cart
  createOrderFromCart: async (req, res) => {
    try {
      const { user_id, delivery_address, delivery_city, delivery_postal_code, delivery_phone, delivery_instructions } = req.body;

      if (!user_id) {
        return res.status(400).json({ error: "user_id is required" });
      }

      const addressData = {
        delivery_address,
        delivery_city,
        delivery_postal_code,
        delivery_phone,
        delivery_instructions,
      };

      const order = await orderService.createOrderFromCart(user_id, addressData);
      res.json(order);
    } catch (err) {
      console.error("Error creating order:", err.message);
      res.status(500).json({ error: err.message });
    }
  },

  // Get order history for a user
  getOrderHistory: async (req, res) => {
    try {
      const { user_id } = req.params;
      if (!user_id) return res.status(400).json({ error: "user_id required" });

      const orders = await orderRepo.getOrdersByUser(user_id);
      res.json(orders);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  },

  // Get a single order (for receipt)
  getOrderDetails: async (req, res) => {
    try {
      const { order_id } = req.params;
      if (!order_id) {
        return res.status(400).json({ error: "order_id required" });
      }

      const order = await orderRepo.getOrderById(order_id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      // If authenticated user is not admin, ensure they own the order
      if (req.user && req.user.role !== "admin" && req.user.id !== order.user_id) {
        return res.status(403).json({ error: "Not authorized to view this order" });
      }

      const items = await orderRepo.getOrderItems(order.id);
      order.items = items;

      res.json(order);
    } catch (err) {
      console.error("Error fetching order details:", err);
      res.status(500).json({ error: err.message });
    }
  },

  // Update order status (e.g., shipped, delivered)
  updateOrderStatus: async (req, res) => {
    try {
      const { order_id, status } = req.body;
      if (!order_id || !status)
        return res.status(400).json({ error: "order_id and status required" });

      const updatedOrder = await orderRepo.updateOrderStatus(order_id, status);
      res.json(updatedOrder);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  },

  // Get all orders (admin)
  getAllOrders: async (req, res) => {
    try {
      const { limit = 50, offset = 0 } = req.query; // pagination
      const orders = await orderRepo.getAllOrders(
        parseInt(limit),
        parseInt(offset)
      );
      res.json(orders);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  },
};
