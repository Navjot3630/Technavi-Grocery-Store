const service = require("./catalog.service");

module.exports = {
  createCategory: async (req, res) => {
    try {
      const { name } = req.body;
      const category = await service.createCategory(name);
      res.json(category);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  getCategories: async (req, res) => {
    const categories = await service.getCategories();
    res.json(categories);
  },

  createProduct: async (req, res) => {
    try {
      const product = await service.createProduct(req.body);
      res.json(product);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  getProducts: async (req, res) => {
    const products = await service.getProducts();
    res.json(products);
  },

  getProductsByCategory: async (req, res) => {
    const { category_id } = req.params;
    const products = await service.getProductsByCategory(category_id);
    res.json(products);
  },

  getProductById: async (req, res) => {
    try {
      const { id } = req.params;
      const product = await service.getProductById(id);
      res.json(product);
    } catch (err) {
      res.status(404).json({ error: err.message });
    }
  },

  updateProduct: async (req, res) => {
    try {
      const { id } = req.params;
      const product = await service.updateProduct(id, req.body);
      res.json(product);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  deleteProduct: async (req, res) => {
    try {
      const { id } = req.params;
      await service.deleteProduct(id);
      res.json({ message: "Product deleted successfully" });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },
};
