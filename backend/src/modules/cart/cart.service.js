const repo = require("./cart.repository");

module.exports = {
  createCart: async (user_id) => repo.createCart(user_id),
  getCart: async (user_id) => {
    let cart = await repo.getCartByUser(user_id);
    if (!cart) cart = await repo.createCart(user_id);
    return cart;
  },
  addItem: async (cart_id, product_id, quantity) => repo.addItem(cart_id, product_id, quantity),
  updateItem: async (item_id, quantity) => repo.updateItemQuantity(item_id, quantity),
  removeItem: async (item_id) => repo.removeItem(item_id),
  getItems: async (cart_id) => repo.getCartItems(cart_id)
};
