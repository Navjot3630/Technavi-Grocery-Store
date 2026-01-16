const repo = require("./catalog.repository");

module.exports = {
  createCategory: async (name) => repo.createCategory(name),
  getCategories: async () => repo.getCategories(),

  createProduct: async (data) => repo.createProduct(data),
  getProducts: async () => repo.getProducts(),
  getProductsByCategory: async (category_id) => repo.getProductsByCategory(category_id),
  getProductById: async (id) => {
    const product = await repo.getProductById(id);
    if (!product) throw new Error("Product not found");
    return product;
  },
  updateProduct: async (id, data) => {
    const product = await repo.getProductById(id);
    if (!product) throw new Error("Product not found");
    return repo.updateProduct(id, data);
  },
  deleteProduct: async (id) => {
    const product = await repo.getProductById(id);
    if (!product) throw new Error("Product not found");
    return repo.deleteProduct(id);
  },
};
