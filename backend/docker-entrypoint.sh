#!/bin/sh
set -e

echo "Waiting for database to be ready..."

# Wait for PostgreSQL to be ready
# Using environment variables from .env file
until pg_isready -h "${DB_HOST:-db}" -p "${DB_PORT:-5432}" -U "${DB_USER:-postgres}" -d "${DB_NAME:-grocery_db}"; do
  echo "Database is unavailable - sleeping"
  sleep 2
done

echo "Database is ready!"

# Ensure the database exists (PostgreSQL should create it, but just in case)
echo "Ensuring database exists..."
PGPASSWORD="${DB_PASSWORD:-postgres}" psql -h "${DB_HOST:-db}" -p "${DB_PORT:-5432}" -U "${DB_USER:-postgres}" -d postgres -tc "SELECT 1 FROM pg_database WHERE datname = '${DB_NAME:-grocery_db}'" | grep -q 1 || \
PGPASSWORD="${DB_PASSWORD:-postgres}" psql -h "${DB_HOST:-db}" -p "${DB_PORT:-5432}" -U "${DB_USER:-postgres}" -d postgres -c "CREATE DATABASE ${DB_NAME:-grocery_db}"

# Run migrations
echo "Running database migrations..."
node src/database/runMigrations.js

# Start the application
echo "Starting backend server..."
exec node src/main.js
