const express = require("express");
const controller = require("./catalog.controller");
const { authenticateToken, requireAdmin } = require("../../shared/middleware");

const router = express.Router();

// Public routes
router.get("/categories", controller.getCategories);
router.get("/products", controller.getProducts);
router.get("/products/category/:category_id", controller.getProductsByCategory);
router.get("/products/:id", controller.getProductById);

// Admin-only routes
router.post("/categories", authenticateToken, requireAdmin, controller.createCategory);
router.post("/products", authenticateToken, requireAdmin, controller.createProduct);
router.put("/products/:id", authenticateToken, requireAdmin, controller.updateProduct);
router.delete("/products/:id", authenticateToken, requireAdmin, controller.deleteProduct);

module.exports = router;
