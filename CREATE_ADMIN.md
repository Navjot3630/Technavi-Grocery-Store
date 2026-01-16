# How to Create an Admin Account

There are several ways to create an admin account for your grocery store:

## Method 1: Using the Script (Recommended)

Run the provided script from the backend directory:

```bash
cd backend
npm run create-admin <email> <password>
```

**Example:**
```bash
npm run create-admin admin@grocery.com admin123
```

Or directly with node:
```bash
node src/scripts/createAdmin.js admin@grocery.com admin123
```

## Method 2: Using Docker

If you're running the backend in Docker:

```bash
# Execute the script inside the container
docker exec -it grocery-backend node src/scripts/createAdmin.js admin@grocery.com admin123
```

## Method 3: Direct Database Update

If you already have a user account, you can update it to admin role:

### Using psql:
```sql
-- Connect to your database
psql -h localhost -U your_user -d your_database

-- Update user to admin role
UPDATE users 
SET role_id = (SELECT id FROM roles WHERE name = 'admin') 
WHERE email = 'your-email@example.com';
```

### Using Docker:
```bash
docker exec -it grocery-db psql -U postgres -d grocery_db -c "UPDATE users SET role_id = (SELECT id FROM roles WHERE name = 'admin') WHERE email = 'your-email@example.com';"
```

## Method 4: Register and Update Role

1. Register a new account through the frontend (it will be created as 'customer')
2. Then update the role in the database:

```sql
UPDATE users 
SET role_id = (SELECT id FROM roles WHERE name = 'admin') 
WHERE email = 'your-email@example.com';
```

## Method 5: Create Admin During Registration (Development Only)

For development purposes, you can temporarily modify the registration to accept admin role. **Note: This is not recommended for production.**

In `backend/src/modules/auth/auth.controller.js`, you could add:

```javascript
register: async (req, res) => {
  try {
    const { email, password, role, name, adminSecret } = req.body;
    
    // Only allow admin creation with a secret key
    let userRole = role || 'customer';
    if (userRole === 'admin' && adminSecret !== process.env.ADMIN_SECRET) {
      return res.status(403).json({ error: "Invalid admin secret" });
    }
    
    const user = await service.register(email, password, userRole);
    // ... rest of the code
  }
}
```

Then set `ADMIN_SECRET` in your `.env` file and use it during registration.

## Verify Admin Account

After creating the admin account, you can verify it by:

1. Logging in through the frontend
2. You should see an "Admin" link in the navbar
3. You can access `/admin` route to manage products

## Default Admin Credentials (For Testing)

If you want to create a default admin account for testing, you can add this to your migration or run:

```sql
-- Create admin user
INSERT INTO users (email, role_id) 
VALUES ('admin@grocery.com', (SELECT id FROM roles WHERE name = 'admin'))
ON CONFLICT (email) DO UPDATE SET role_id = (SELECT id FROM roles WHERE name = 'admin');

-- Set password (password: admin123)
-- You'll need to hash this password first using bcrypt
```

## Security Notes

- **Never** expose admin creation endpoints publicly in production
- Always use strong passwords for admin accounts
- Consider implementing two-factor authentication for admin accounts
- Regularly audit admin accounts and remove unused ones
