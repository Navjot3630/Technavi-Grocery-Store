const service = require("./cart.service");

module.exports = {
  // GET /api/cart/:user_id
  getCart: async (req, res) => {
    try {
      const user_id = req.params.user_id;
      const cart = await service.getCart(user_id);
      const items = await service.getItems(cart.id);
      res.json({ cart, items });
    } catch (err) {
      console.error("Error getting cart:", err);
      res.status(500).json({ error: "Failed to load cart" });
    }
  },

  // POST /api/cart/add
  // Frontend sends: { user_id, product_id, quantity }
  addItem: async (req, res) => {
    try {
      const { user_id, product_id, quantity } = req.body;
      if (!user_id || !product_id || !quantity) {
        return res
          .status(400)
          .json({ error: "user_id, product_id and quantity are required" });
      }

      // Ensure the user has a cart (creates one if missing)
      const cart = await service.getCart(user_id);
      const item = await service.addItem(cart.id, product_id, quantity);
      res.json(item);
    } catch (err) {
      console.error("Error adding item to cart:", err);
      res.status(500).json({ error: "Failed to add item to cart" });
    }
  },

  // PUT /api/cart/update
  // Frontend sends: { user_id, cart_item_id, quantity }
  updateItem: async (req, res) => {
    try {
      const { cart_item_id, quantity } = req.body;
      if (!cart_item_id || !quantity) {
        return res
          .status(400)
          .json({ error: "cart_item_id and quantity are required" });
      }

      const item = await service.updateItem(cart_item_id, quantity);
      res.json(item);
    } catch (err) {
      console.error("Error updating cart item:", err);
      res.status(500).json({ error: "Failed to update cart item" });
    }
  },

  // DELETE /api/cart/remove
  // Frontend sends in body: { user_id, cart_item_id }
  removeItem: async (req, res) => {
    try {
      const { cart_item_id } = req.body;
      if (!cart_item_id) {
        return res
          .status(400)
          .json({ error: "cart_item_id is required" });
      }

      await service.removeItem(cart_item_id);
      res.json({ message: "Item removed" });
    } catch (err) {
      console.error("Error removing cart item:", err);
      res.status(500).json({ error: "Failed to remove cart item" });
    }
  },
};
