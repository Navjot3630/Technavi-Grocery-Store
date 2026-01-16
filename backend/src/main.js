const express = require("express");
const cors = require("cors");

require("dotenv").config();
require("./database");

const app = express();

// Trust proxy - important for Cloudflare Tunnel and reverse proxies
app.set("trust proxy", true);

// Configure CORS to allow requests from any origin (for Cloudflare Tunnel)
// In production, you may want to restrict this to specific domains
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, Postman, or same-origin requests)
    // This is necessary for Cloudflare Tunnel to work properly
    if (!origin) return callback(null, true);
    
    // Allow all origins - adjust this in production to specific domains
    callback(null, true);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
};

app.use(cors(corsOptions));
// Increase body size limit to handle base64 images (10MB limit)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Disable strict host checking for Cloudflare Tunnel
app.disable("x-powered-by");

// Health check (IMPORTANT)
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    app: process.env.APP_NAME,
    environment: process.env.NODE_ENV,
    host: req.get("host"),
    origin: req.get("origin"),
  });
});

// Add a root endpoint for debugging
app.get("/", (req, res) => {
  res.json({
    message: "TechNavi Grocery API",
    version: "1.0.0",
    endpoints: {
      health: "/health",
      auth: "/api/auth",
      catalog: "/api/catalog",
      cart: "/api/cart",
      order: "/api/order",
      payment: "/api/payment",
    },
  });
});

const registerRoutes = require("./routes");
registerRoutes(app);

const PORT = process.env.BACKEND_PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend running on port ${PORT}`);
});
