const pool = require("../../database");
const queries = require("./cart.model");

module.exports = {
  createCart: async (user_id) => (await pool.query(queries.createCart, [user_id])).rows[0],

  getCartByUser: async (user_id) => (await pool.query(queries.getCartByUser, [user_id])).rows[0],

  addItem: async (cart_id, product_id, quantity) => {
    // Add or update the item in the cart
    await pool.query(queries.addItem, [cart_id, product_id, quantity]);

    // Return the item with product details
    const result = await pool.query(queries.getCartItems, [cart_id]);
    return result.rows.find(row => row.product_id === product_id);
  },

  updateItemQuantity: async (item_id, quantity) => (await pool.query(queries.updateItemQuantity, [quantity, item_id])).rows[0],

  removeItem: async (item_id) => await pool.query(queries.removeItem, [item_id]),

  getCartItems: async (cart_id) => (await pool.query(queries.getCartItems, [cart_id])).rows
};
