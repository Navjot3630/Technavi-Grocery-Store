module.exports = {
  createUser: `
    INSERT INTO users (email, role_id)
    VALUES ($1, $2)
    RETURNING id, email
  `,
  createCredential: `
    INSERT INTO credentials (user_id, password_hash)
    VALUES ($1, $2)
  `,
  findByEmail: `
    SELECT u.id, u.email, r.name as role, c.password_hash
    FROM users u
    JOIN roles r ON u.role_id = r.id
    JOIN credentials c ON u.id = c.user_id
    WHERE u.email = $1 AND u.is_active = true
  `,
};
