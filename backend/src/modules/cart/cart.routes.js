const express = require("express");
const controller = require("./cart.controller");
const router = express.Router();

router.get("/:user_id", controller.getCart);
router.post("/add", controller.addItem);
router.put("/update", controller.updateItem);
router.delete("/remove", controller.removeItem);

module.exports = router;
