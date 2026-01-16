const pool = require("../../database");
const queries = require("./auth.model");

module.exports = {
  async createUser(email, roleId) {
    const { rows } = await pool.query(queries.createUser, [email, roleId]);
    return rows[0];
  },

  async createCredential(userId, hash) {
    await pool.query(queries.createCredential, [userId, hash]);
  },

  async findByEmail(email) {
    const { rows } = await pool.query(queries.findByEmail, [email]);
    return rows[0];
  },
};
