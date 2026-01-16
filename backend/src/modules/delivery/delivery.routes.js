const express = require("express");
const router = express.Router();
const controller = require("./delivery.controller");
const { authenticateToken, requireAdmin } = require("../../shared/middleware");

// Middleware to check if user is cashier or admin
const requireCashierOrAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  if (req.user.role !== "admin" && req.user.role !== "cashier") {
    return res.status(403).json({ error: "Cashier or admin access required" });
  }
  next();
};

// Middleware to check if user is delivery person
const requireDeliveryPerson = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  if (req.user.role !== "delivery_person") {
    return res.status(403).json({ error: "Delivery person access required" });
  }
  next();
};

// Middleware to allow cashier/admin or delivery person
const requireCashierAdminOrDelivery = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  if (req.user.role !== "admin" && req.user.role !== "cashier" && req.user.role !== "delivery_person") {
    return res.status(403).json({ error: "Access denied" });
  }
  next();
};

// Routes for cashier/admin
router.get("/orders", authenticateToken, requireCashierOrAdmin, controller.getAllOrders);
router.get("/pending", authenticateToken, requireCashierOrAdmin, controller.getPendingDeliveries);
router.post("/assign", authenticateToken, requireCashierOrAdmin, controller.assignOrder);

// Routes for delivery person
router.get("/my-deliveries", authenticateToken, requireDeliveryPerson, controller.getMyDeliveries);
router.get("/available", authenticateToken, requireDeliveryPerson, controller.getPendingDeliveries);
router.post("/claim", authenticateToken, requireDeliveryPerson, controller.claimDelivery);
router.post("/mark-delivered", authenticateToken, requireDeliveryPerson, controller.markAsDelivered);

// Shared route - can be used by cashier/admin or delivery person
router.post("/update-status", authenticateToken, requireCashierAdminOrDelivery, controller.updateDeliveryStatus);

module.exports = router;
