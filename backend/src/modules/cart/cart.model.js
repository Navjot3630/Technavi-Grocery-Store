module.exports = {
  createCart: `
    INSERT INTO carts (user_id) VALUES ($1) RETURNING *
  `,
  getCartByUser: `
    SELECT * FROM carts WHERE user_id = $1
  `,
  addItem: `
    INSERT INTO cart_items (cart_id, product_id, quantity)
    VALUES ($1, $2, $3)
    ON CONFLICT (cart_id, product_id)
    DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity
    RETURNING *
  `,
  updateItemQuantity: `
    UPDATE cart_items SET quantity = $1::int WHERE id = $2::int RETURNING *
  `,
  removeItem: `
    DELETE FROM cart_items WHERE id = $1
  `,
  getCartItems: `
    SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, p.image_url
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
    WHERE ci.cart_id = $1
  `
};
