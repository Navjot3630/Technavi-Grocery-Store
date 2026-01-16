const service = require("./auth.service");

module.exports = {
  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await service.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      const match = await service.verifyPassword(password, user.password_hash);
      if (!match) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = await service.generateToken(user.id, user.role);
      res.json({ 
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      });
    } catch (err) {
      res.status(401).json({ error: err.message });
    }
  },

  register: async (req, res) => {
    try {
      const { email, password, role, name } = req.body;
      const user = await service.register(email, password, role);
      
      // Generate token for immediate login after registration
      const token = await service.generateToken(user.id, user.role);
      
      res.json({ 
        message: "User created", 
        user: {
          id: user.id,
          email: user.email,
          role: user.role || 'customer'
        },
        token
      });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  // Admin-only endpoint to create staff accounts (cashier, delivery_person)
  createStaff: async (req, res) => {
    try {
      const { email, password, role } = req.body;
      
      // Validate role
      if (!role || (role !== "cashier" && role !== "delivery_person")) {
        return res.status(400).json({ error: "Invalid role. Must be 'cashier' or 'delivery_person'" });
      }
      
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }

      const user = await service.register(email, password, role);
      
      res.json({ 
        message: `${role} account created successfully`, 
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },
};
