const express = require("express");
const controller = require("./auth.controller");
const { authenticateToken, requireAdmin } = require("../../shared/middleware");

const router = express.Router();

router.post("/login", controller.login);
router.post("/register", controller.register); // NEW
router.post("/create-staff", authenticateToken, requireAdmin, controller.createStaff); // Admin-only

module.exports = router;
