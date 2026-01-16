const repo = require("./delivery.repository");

module.exports = {
  getAllOrdersForCashier: async (limit, offset) => {
    return await repo.getAllOrdersForCashier(limit, offset);
  },

  getOrdersForDelivery: async (delivery_person_id) => {
    return await repo.getOrdersForDelivery(delivery_person_id);
  },

  getPendingDeliveryOrders: async () => {
    return await repo.getPendingDeliveryOrders();
  },

  assignOrder: async (order_id, delivery_person_id) => {
    return await repo.assignOrder(order_id, delivery_person_id);
  },

  updateDeliveryStatus: async (order_id, status) => {
    return await repo.updateDeliveryStatus(order_id, status);
  },

  markAsDelivered: async (order_id, photo_url) => {
    return await repo.markAsDelivered(order_id, photo_url);
  },
};
