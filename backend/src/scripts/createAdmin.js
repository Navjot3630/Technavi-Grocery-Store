require("dotenv").config();
const bcrypt = require("bcrypt");
const pool = require("../database");

const SALT_ROUNDS = 10;

async function createAdmin() {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log("Usage: node createAdmin.js <email> <password>");
    console.log("Example: node createAdmin.js admin@example.com admin123");
    process.exit(1);
  }

  const [email, password] = args;

  try {
    // Check if user already exists
    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    if (existingUser.rows.length > 0) {
      console.log(`User with email ${email} already exists.`);
      
      // Update existing user to admin
      const { rows: roleRows } = await pool.query(
        "SELECT id FROM roles WHERE name = 'admin'"
      );
      
      if (roleRows.length === 0) {
        console.error("Admin role not found. Please run migrations first.");
        process.exit(1);
      }

      await pool.query(
        "UPDATE users SET role_id = $1 WHERE email = $2",
        [roleRows[0].id, email]
      );

      // Update password
      const hash = await bcrypt.hash(password, SALT_ROUNDS);
      await pool.query(
        "UPDATE credentials SET password_hash = $1 WHERE user_id = $2",
        [hash, existingUser.rows[0].id]
      );

      console.log(`✓ Updated user ${email} to admin role with new password.`);
      process.exit(0);
    }

    // Get admin role ID
    const { rows: roleRows } = await pool.query(
      "SELECT id FROM roles WHERE name = 'admin'"
    );

    if (roleRows.length === 0) {
      console.error("Admin role not found. Please run migrations first.");
      process.exit(1);
    }

    const roleId = roleRows[0].id;

    // Create user
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const { rows: userRows } = await pool.query(
      "INSERT INTO users (email, role_id) VALUES ($1, $2) RETURNING id",
      [email, roleId]
    );

    const userId = userRows[0].id;

    // Create credentials
    await pool.query(
      "INSERT INTO credentials (user_id, password_hash) VALUES ($1, $2)",
      [userId, hash]
    );

    console.log(`✓ Admin account created successfully!`);
    console.log(`  Email: ${email}`);
    console.log(`  Role: admin`);
    console.log(`\nYou can now login with these credentials.`);

    process.exit(0);
  } catch (error) {
    console.error("Error creating admin account:", error);
    process.exit(1);
  }
}

createAdmin();
