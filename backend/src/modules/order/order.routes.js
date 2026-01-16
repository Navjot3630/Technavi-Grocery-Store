const express = require("express");
const router = express.Router();
const orderController = require("./order.controller");
const { authenticateToken, requireAdmin } = require("../../shared/middleware");

// POST /api/order/create
router.post("/create", authenticateToken, orderController.createOrderFromCart);

// Authenticated user order history
router.get("/history/:user_id", authenticateToken, orderController.getOrderHistory);

// Single order details (for receipt) - must be owner or admin
router.get("/:order_id", authenticateToken, orderController.getOrderDetails);

// Admin: update order status
router.post(
  "/update-status",
  authenticateToken,
  requireAdmin,
  orderController.updateOrderStatus
);

// Admin: get all orders
router.get("/all", authenticateToken, requireAdmin, orderController.getAllOrders);

module.exports = router;
