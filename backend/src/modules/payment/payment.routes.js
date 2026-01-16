const express = require("express");
const router = express.Router();
const paymentController = require("./payment.controller");

// POST /api/payment/create
router.post("/create", paymentController.createPayment);

// POST /api/payment/mark-paid
router.post("/mark-paid", paymentController.markPaid);

// GET /api/payment/config — returns publishable key for frontend
router.get("/config", (req, res) => {
  res.json({ publishableKey: process.env.STRIPE_PUBLISHABLE_KEY });
});

module.exports = router;
