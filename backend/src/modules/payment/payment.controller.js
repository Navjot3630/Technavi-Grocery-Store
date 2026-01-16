const paymentService = require("./payment.service");
const orderRepo = require("../order/order.repository");

module.exports = {
  createPayment: async (req, res) => {
    try {
      const { order_id } = req.body;
      if (!order_id) return res.status(400).json({ error: "order_id is required" });

      const order = await orderRepo.getOrderById(order_id);
      if (!order) return res.status(404).json({ error: "Order not found" });

      const paymentIntent = await paymentService.createPaymentIntent(order.total);

      res.json({
        clientSecret: paymentIntent.client_secret,
        order
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  },

  markPaid: async (req, res) => {
    try {
      const { order_id } = req.body;
      if (!order_id) return res.status(400).json({ error: "order_id is required" });

      // Update payment status to paid
      await orderRepo.updatePaymentStatus(order_id, "paid");
      
      // Mark order as ready for delivery (so delivery persons can see it)
      await orderRepo.updateOrderStatus(order_id, "pending");
      
      // Update delivery status to ready
      const pool = require("../../database");
      await pool.query(
        "UPDATE orders SET delivery_status = 'ready' WHERE id = $1",
        [order_id]
      );

      const updatedOrder = await orderRepo.getOrderById(order_id);
      res.json(updatedOrder);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  }
};
