module.exports = {
  createCategory: `
    INSERT INTO categories (name)
    VALUES ($1)
    RETURNING *
  `,
  getCategories: `
    SELECT * FROM categories ORDER BY name
  `,
  createProduct: `
    INSERT INTO products (name, category_id, description, price, stock, image_url)
    VALUES ($1,$2,$3,$4,$5,$6)
    RETURNING *
  `,
  getProducts: `
    SELECT p.id, p.name, p.description, p.price, p.stock, p.image_url, c.name AS category
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    ORDER BY p.name
  `,
  getProductsByCategory: `
    SELECT p.id, p.name, p.description, p.price, p.stock, p.image_url
    FROM products p
    WHERE p.category_id = $1
    ORDER BY p.name
  `,
  getProductById: `
    SELECT p.*, c.name as category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.id = $1
  `,
  updateProduct: `
    UPDATE products
    SET name = $2, category_id = $3, description = $4, price = $5, stock = $6, image_url = $7
    WHERE id = $1
    RETURNING *
  `,
  deleteProduct: `
    DELETE FROM products
    WHERE id = $1
    RETURNING *
  `
};
