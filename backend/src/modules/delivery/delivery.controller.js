const service = require("./delivery.service");

module.exports = {
  // Get all orders (for cashier and admin)
  getAllOrders: async (req, res) => {
    try {
      const { limit = 50, offset = 0 } = req.query;
      const orders = await service.getAllOrdersForCashier(
        parseInt(limit),
        parseInt(offset)
      );
      res.json(orders);
    } catch (err) {
      console.error("Error fetching orders:", err);
      res.status(500).json({ error: err.message });
    }
  },

  // Get orders assigned to delivery person
  getMyDeliveries: async (req, res) => {
    try {
      const delivery_person_id = req.user.id;
      const orders = await service.getOrdersForDelivery(delivery_person_id);
      res.json(orders);
    } catch (err) {
      console.error("Error fetching deliveries:", err);
      res.status(500).json({ error: err.message });
    }
  },

  // Get pending orders for assignment (admin/cashier)
  getPendingDeliveries: async (req, res) => {
    try {
      const orders = await service.getPendingDeliveryOrders();
      res.json(orders);
    } catch (err) {
      console.error("Error fetching pending deliveries:", err);
      res.status(500).json({ error: err.message });
    }
  },

  // Assign order to delivery person (admin/cashier)
  assignOrder: async (req, res) => {
    try {
      const { order_id, delivery_person_id } = req.body;
      if (!order_id || !delivery_person_id) {
        return res.status(400).json({ error: "order_id and delivery_person_id required" });
      }
      const order = await service.assignOrder(order_id, delivery_person_id);
      res.json(order);
    } catch (err) {
      console.error("Error assigning order:", err);
      res.status(500).json({ error: err.message });
    }
  },

  // Update delivery status
  updateDeliveryStatus: async (req, res) => {
    try {
      const { order_id, status } = req.body;
      if (!order_id || !status) {
        return res.status(400).json({ error: "order_id and status required" });
      }
      const order = await service.updateDeliveryStatus(order_id, status);
      res.json(order);
    } catch (err) {
      console.error("Error updating delivery status:", err);
      res.status(500).json({ error: err.message });
    }
  },

  // Mark order as delivered with photo
  markAsDelivered: async (req, res) => {
    try {
      const { order_id, photo_url } = req.body;
      if (!order_id) {
        return res.status(400).json({ error: "order_id required" });
      }

      if (!photo_url) {
        return res.status(400).json({ error: "photo_url is required" });
      }

      // Validate base64 image format
      if (!photo_url.startsWith('data:image/')) {
        return res.status(400).json({ error: "Invalid image format" });
      }
      
      // Verify the order is assigned to this delivery person
      const delivery_person_id = req.user.id;
      const orders = await service.getOrdersForDelivery(delivery_person_id);
      const order = orders.find(o => o.id === parseInt(order_id));
      
      if (!order) {
        return res.status(403).json({ error: "Order not assigned to you" });
      }

      // Check if photo is too large (limit to 5MB base64)
      if (photo_url.length > 5 * 1024 * 1024) {
        return res.status(400).json({ error: "Image is too large. Please compress it." });
      }

      const updatedOrder = await service.markAsDelivered(order_id, photo_url);
      res.json(updatedOrder);
    } catch (err) {
      console.error("Error marking as delivered:", err);
      // Provide more specific error messages
      if (err.message && err.message.includes('value too long')) {
        return res.status(400).json({ error: "Image is too large. Please use a smaller image." });
      }
      res.status(500).json({ error: err.message || "Failed to mark order as delivered" });
    }
  },

  // Claim a delivery (first person to click gets it)
  claimDelivery: async (req, res) => {
    try {
      const { order_id } = req.body;
      if (!order_id) {
        return res.status(400).json({ error: "order_id required" });
      }

      const delivery_person_id = req.user.id;
      
      // Try to assign the order (will fail if already assigned)
      const order = await service.assignOrder(order_id, delivery_person_id);
      
      if (!order) {
        return res.status(409).json({ error: "Order already claimed by another delivery person" });
      }

      res.json({ 
        message: "Delivery claimed successfully",
        order 
      });
    } catch (err) {
      console.error("Error claiming delivery:", err);
      // Check if it's a unique constraint violation (already assigned)
      if (err.message && err.message.includes("already")) {
        return res.status(409).json({ error: "Order already claimed by another delivery person" });
      }
      res.status(500).json({ error: err.message });
    }
  },
};
