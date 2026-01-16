const orderRepo = require("./order.repository");
const cartService = require("../cart/cart.service");
const cartRepo = require("../cart/cart.repository");

module.exports = {
  createOrderFromCart: async (user_id, addressData = {}) => {
    // 1️⃣ Get the user's cart
    const cart = await cartRepo.getCartByUser(user_id);
    if (!cart) {
      throw new Error("Cart not found for this user");
    }

    const items = await cartRepo.getCartItems(cart.id);
    if (!items || items.length === 0) {
      throw new Error("Cart is empty");
    }

    // 2️⃣ Calculate subtotal
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    
    // 3️⃣ Add delivery fee ($10)
    const DELIVERY_FEE = 10.00;
    const total = subtotal + DELIVERY_FEE;

    // 4️⃣ Create order with address
    const order = await orderRepo.createOrder(user_id, total, addressData);

    // 4️⃣ Add order items
    const orderItems = [];
    for (const item of items) {
      const orderItem = await orderRepo.createOrderItem(
        order.id,
        item.product_id,
        item.quantity,
        item.price
      );
      orderItems.push(orderItem);
    }

    // 5️⃣ Optionally clear cart
    for (const item of items) {
      await cartRepo.removeItem(item.id);
    }

    // 6️⃣ Attach items to order object for response
    order.items = orderItems;

    return order;
  }
};
