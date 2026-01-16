const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const repo = require("./auth.repository");
const pool = require("../../database");

const SALT_ROUNDS = 10;

module.exports = {
  async getUserByEmail(email) {
    return await repo.findByEmail(email);
  },

  async verifyPassword(password, hash) {
    return await bcrypt.compare(password, hash);
  },

  async generateToken(userId, role) {
    return jwt.sign(
      { id: userId, role: role },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: "24h" }
    );
  },

  register: async (email, password, roleName) => {
    // Default to 'customer' role if no role is provided
    const role = roleName || 'customer';
    
    // Find role ID
    const { rows } = await pool.query("SELECT id FROM roles WHERE name = $1", [role]);
    if (!rows[0]) {
      // If role doesn't exist, try to use customer as fallback
      const { rows: customerRows } = await pool.query("SELECT id FROM roles WHERE name = 'customer'");
      if (!customerRows[0]) {
        throw new Error("Default 'customer' role not found. Please run migrations.");
      }
      const roleId = customerRows[0].id;
      const hash = await bcrypt.hash(password, SALT_ROUNDS);
      const user = await repo.createUser(email, roleId);
      await repo.createCredential(user.id, hash);
      // Return user with role info
      return { ...user, role: 'customer' };
    }

    const roleId = rows[0].id;
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await repo.createUser(email, roleId);
    await repo.createCredential(user.id, hash);
    // Return user with role info
    return { ...user, role: role };
  },
};
