# TechNavi Grocery Store

A full-stack grocery e-commerce platform with role-based access control, delivery management, and payment processing.

## 🚀 Features

- **Customer Features**
  - Browse products by category
  - Add items to cart
  - Secure checkout with address collection
  - Order history and receipts
  - View delivery confirmation photos
  - $10 delivery fee included

- **Admin Features**
  - Product management (add, edit, delete)
  - Category management
  - View all orders
  - Create staff accounts (cashier, delivery person)

- **Cashier Features**
  - View all orders
  - Manage order status
  - Mark orders as ready for delivery

- **Delivery Person Features**
  - View available deliveries (first-come-first-served claiming)
  - Real-time notifications for new orders
  - Update delivery status
  - Upload delivery confirmation photos

## 🛠 Tech Stack

- **Frontend**: React.js (React Router, Axios, Stripe Elements)
- **Backend**: Node.js with Express.js
- **Database**: PostgreSQL 15
- **Authentication**: JWT (JSON Web Tokens)
- **Payment**: Stripe
- **Containerization**: Docker & Docker Compose
- **Web Server**: Nginx (for production frontend)

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Docker** (version 20.10 or higher)
- **Docker Compose** (version 2.0 or higher)
- **Node.js** (v18 or higher) - Optional, for local development
- **npm** or **yarn** - Optional, for local development
- **Git**

### Verify Installation

```bash
docker --version
docker compose version
node --version  # Optional
npm --version   # Optional
```

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd dirum-manna-grocery
```

**Important**: You don't need to install Node.js or run `npm install` locally. Docker will handle everything!

### 2. Environment Setup

Create a `.env` file in the root directory:

```bash
# Database Configuration
DB_HOST=db
DB_PORT=5432
DB_NAME=grocery_db
DB_USER=postgres
DB_PASSWORD=your_secure_password_here

# Backend Configuration
BACKEND_PORT=5000
NODE_ENV=production
APP_NAME=TechNavi Grocery

# JWT Secret (generate a strong random string)
JWT_SECRET=your_super_secret_jwt_key_change_in_production

# Stripe Configuration (get from https://dashboard.stripe.com/apikeys)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
```

**Important**: 
- Replace `your_secure_password_here` with a strong database password
- Replace `your_super_secret_jwt_key_change_in_production` with a secure random string
- Get your Stripe keys from [Stripe Dashboard](https://dashboard.stripe.com/apikeys)

### 3. Update Frontend API URL (Optional)

If you're deploying to a custom domain, update `docker-compose.yml`:

```yaml
frontend:
  build:
    context: ./frontend
    args:
      REACT_APP_API_URL: https://your-domain.com/api  # Update this
```

For local development, you can use:
```yaml
REACT_APP_API_URL: http://localhost:5000/api
```

### 4. Build and Run with Docker

```bash
# Build and start all services
docker compose up --build

# Or run in detached mode (background)
docker compose up -d --build
```

This will:
- Build the frontend React app
- Build the backend Node.js API
- Start PostgreSQL database
- Run database migrations automatically
- Seed default categories
- Start all services

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health
- **Database**: localhost:5432

## 👤 Creating User Accounts

### Create Admin Account

After the containers are running:

```bash
docker exec -it grocery-backend node src/scripts/createAdmin.js admin@grocery.com your_password
```

Or using npm script:
```bash
docker exec -it grocery-backend npm run create-admin admin@grocery.com your_password
```

### Create Staff Accounts (Cashier/Delivery Person)

1. Log in as admin at http://localhost:3000/login
2. Navigate to **Admin Dashboard** → **Staff Management** tab
3. Click **Create Staff Account**
4. Fill in:
   - Email address
   - Password (minimum 6 characters)
   - Role (Cashier or Delivery Person)
5. Click **Create Account**

### Register as Customer

1. Go to http://localhost:3000/login
2. Click **Register** (if not already on register form)
3. Fill in name, email, and password
4. Click **Register**

## 📦 What Files Are Needed?

**For Docker Deployment**: You only need:
- ✅ Source code (`src/` folders)
- ✅ `package.json` and `package-lock.json` files
- ✅ Dockerfiles and `docker-compose.yml`
- ✅ `.env` file (create this)
- ✅ Logo file (`frontend/public/technavi-logo.png`)

**You DON'T need**:
- ❌ `node_modules/` folders (Docker installs these inside containers)
- ❌ `build/` folder (Docker builds this)
- ❌ Local database files

The `.dockerignore` files ensure `node_modules` are excluded from Docker builds, making them faster and smaller.

## 📁 Project Structure

```
dirum-manna-grocery/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── database/        # Database connection & migrations
│   │   │   └── migrations/  # SQL migration files
│   │   ├── modules/         # Feature modules
│   │   │   ├── auth/        # Authentication
│   │   │   ├── catalog/     # Products & categories
│   │   │   ├── cart/        # Shopping cart
│   │   │   ├── order/       # Orders
│   │   │   ├── payment/     # Stripe payments
│   │   │   └── delivery/    # Delivery management
│   │   ├── scripts/         # Utility scripts
│   │   ├── shared/          # Shared middleware
│   │   └── main.js          # Entry point
│   ├── docker-entrypoint.sh # Docker startup script
│   └── dockerfile           # Backend Dockerfile
│
├── frontend/
│   ├── public/              # Static files (logo, favicon)
│   ├── src/
│   │   ├── api/             # API client configuration
│   │   ├── components/      # Reusable components
│   │   ├── context/         # React Context (Auth)
│   │   ├── css/             # Stylesheets
│   │   ├── pages/           # Page components
│   │   └── App.js           # Main app component
│   ├── nginx.conf           # Nginx configuration
│   └── dockerfile           # Frontend Dockerfile
│
├── docker-compose.yml       # Docker orchestration
└── .env                     # Environment variables (create this)
```

## 🔄 Database Migrations

Migrations run automatically when the backend container starts. The migration system:

1. Checks which migrations have been executed
2. Runs new migrations in order
3. Seeds default categories
4. Creates necessary database structures

### Manual Migration (if needed)

```bash
docker exec -it grocery-backend node src/database/runMigrations.js
```

### Migration Files

- `001_auth.sql` - Users, roles, authentication
- `002_catalog.sql` - Products and categories
- `003_cart.sql` - Shopping cart and orders
- `004_cart_items_unique.sql` - Cart items unique constraint
- `005_seed_admin_and_categories.sql` - Default categories
- `006_roles_and_delivery.sql` - Cashier, delivery person roles, delivery tracking

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/create-staff` - Create staff account (admin only)

### Catalog
- `GET /api/catalog/products` - Get all products
- `GET /api/catalog/products/:id` - Get single product
- `GET /api/catalog/categories` - Get all categories
- `POST /api/catalog/products` - Create product (admin only)
- `PUT /api/catalog/products/:id` - Update product (admin only)
- `DELETE /api/catalog/products/:id` - Delete product (admin only)

### Cart
- `GET /api/cart/:user_id` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `POST /api/cart/update` - Update cart item quantity
- `POST /api/cart/remove` - Remove item from cart

### Orders
- `POST /api/order/create` - Create order from cart
- `GET /api/order/history/:user_id` - Get user's order history
- `GET /api/order/:order_id` - Get order details
- `GET /api/order/all` - Get all orders (admin only)

### Payment
- `POST /api/payment/create` - Create payment intent
- `POST /api/payment/mark-paid` - Mark order as paid

### Delivery
- `GET /api/delivery/orders` - Get all orders (cashier/admin)
- `GET /api/delivery/pending` - Get pending deliveries (cashier/admin)
- `GET /api/delivery/available` - Get available deliveries (delivery person)
- `GET /api/delivery/my-deliveries` - Get assigned deliveries (delivery person)
- `POST /api/delivery/claim` - Claim a delivery (delivery person)
- `POST /api/delivery/update-status` - Update delivery status
- `POST /api/delivery/mark-delivered` - Mark as delivered with photo
- `POST /api/delivery/assign` - Assign order to delivery person (cashier/admin)

## 🧪 Development

### Running with Docker (Recommended)

Docker handles all dependencies automatically. You don't need:
- ❌ `node_modules` folders (excluded via `.dockerignore`)
- ❌ Local Node.js installation
- ❌ Running `npm install` manually

Just run:
```bash
docker compose up --build
```

### Running Locally (Without Docker)

If you prefer to run without Docker, you'll need Node.js installed:

#### Backend

```bash
cd backend
npm install  # Only needed once
npm start
```

Backend will run on http://localhost:5000

#### Frontend

```bash
cd frontend
npm install  # Only needed once
npm start
```

Frontend will run on http://localhost:3000

**Note**: You'll need PostgreSQL running locally and update `.env` with local database credentials.

### Viewing Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f db
```

### Stopping Services

```bash
# Stop all services
docker compose down

# Stop and remove volumes (⚠️ deletes database data)
docker compose down -v
```

## 🔐 User Roles

- **customer**: Default role for registered users
- **admin**: Full access to all features
- **cashier**: Can view and manage orders
- **delivery_person**: Can view and claim deliveries

## 🐛 Troubleshooting

### Database Connection Issues

```bash
# Check if database is running
docker compose ps

# Check database logs
docker compose logs db

# Test database connection
docker exec -it grocery-db psql -U postgres -d grocery_db
```

### Frontend Not Loading

1. Check if backend is running: http://localhost:5000/health
2. Check browser console for errors
3. Verify `REACT_APP_API_URL` in `docker-compose.yml`
4. Rebuild frontend: `docker compose build frontend`

### Migration Errors

```bash
# View migration logs
docker compose logs backend | grep -i migration

# Manually run migrations
docker exec -it grocery-backend node src/database/runMigrations.js
```

### Port Already in Use

If ports 3000, 5000, or 5432 are already in use:

1. Stop the conflicting service, or
2. Update ports in `docker-compose.yml`:
   ```yaml
   ports:
     - "3001:80"  # Frontend
     - "5001:5000"  # Backend
     - "5433:5432"  # Database
   ```

### Clear Everything and Start Fresh

```bash
# Stop and remove all containers, networks, and volumes
docker compose down -v

# Remove images (optional)
docker compose down --rmi all

# Rebuild from scratch
docker compose up --build
```

## 🌐 Deployment

### Production Considerations

1. **Environment Variables**: Use secure values in production
2. **Database**: Use managed PostgreSQL service (AWS RDS, Azure, etc.)
3. **SSL/TLS**: Configure HTTPS for frontend and backend
4. **Stripe**: Use production API keys (not test keys)
5. **CORS**: Restrict CORS to your production domain
6. **JWT Secret**: Use a strong, randomly generated secret
7. **Logo**: Ensure `technavi-logo.png` is in `frontend/public/`

### Cloudflare Tunnel Setup

For exposing the app via Cloudflare Tunnel, see the setup documentation in the repository.

## 📝 Default Data

On first run, the following are automatically created:

- **Categories**: Fruits, Vegetables, Dairy, Bakery, Beverages, Snacks, Frozen Foods, Meat & Seafood, Pantry Essentials, Household & Cleaning

## 🔒 Security Notes

- Never commit `.env` file to version control
- Use strong passwords for database and admin accounts
- Rotate JWT secrets regularly
- Keep dependencies updated
- Use HTTPS in production
- Implement rate limiting for API endpoints
- Regularly audit user accounts

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review Docker logs: `docker compose logs`
3. Check browser console for frontend errors
4. Verify environment variables are set correctly

## 📄 License

[Add your license here]

---

**Happy Coding! 🎉**
