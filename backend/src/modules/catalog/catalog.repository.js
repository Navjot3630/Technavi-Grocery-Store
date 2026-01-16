const pool = require("../../database");
const queries = require("./catalog.model");

module.exports = {
  async createCategory(name) {
    const { rows } = await pool.query(queries.createCategory, [name]);
    return rows[0];
  },

  async getCategories() {
    const { rows } = await pool.query(queries.getCategories);
    return rows;
  },

  async createProduct({ name, category_id, description, price, stock, image_url }) {
    const { rows } = await pool.query(queries.createProduct, [name, category_id, description, price, stock, image_url]);
    return rows[0];
  },

  async getProducts() {
    const { rows } = await pool.query(queries.getProducts);
    return rows;
  },

  async getProductsByCategory(category_id) {
    const { rows } = await pool.query(queries.getProductsByCategory, [category_id]);
    return rows;
  },

  async getProductById(id) {
    const { rows } = await pool.query(queries.getProductById, [id]);
    return rows[0];
  },

  async updateProduct(id, { name, category_id, description, price, stock, image_url }) {
    const { rows } = await pool.query(queries.updateProduct, [
      id,
      name,
      category_id,
      description,
      price,
      stock,
      image_url,
    ]);
    return rows[0];
  },

  async deleteProduct(id) {
    const { rows } = await pool.query(queries.deleteProduct, [id]);
    return rows[0];
  },
};
