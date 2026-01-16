const fs = require("fs");
const path = require("path");
const pool = require("./index");

async function runMigrations() {
  const migrationsDir = path.join(__dirname, "migrations");
  
  if (!fs.existsSync(migrationsDir)) {
    console.log("Migrations directory not found, skipping migrations...");
    return;
  }

  const files = fs.readdirSync(migrationsDir).sort();

  if (files.length === 0) {
    console.log("No migration files found, skipping migrations...");
    return;
  }

  console.log("Starting database migrations...");

  let client;
  try {
    client = await pool.connect();
  } catch (error) {
    console.error("Failed to connect to database:", error.message);
    throw error;
  }

  try {
    // Create migrations table to track which migrations have been run
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) UNIQUE NOT NULL,
        executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    for (const file of files) {
      if (!file.endsWith(".sql")) {
        console.log(`Skipping non-SQL file: ${file}`);
        continue;
      }

      // Check if migration has already been run
      const checkResult = await client.query(
        "SELECT filename FROM schema_migrations WHERE filename = $1",
        [file]
      );

      if (checkResult.rows.length > 0) {
        console.log(`✓ Migration ${file} already executed, skipping...`);
        continue;
      }

      console.log(`Running migration: ${file}...`);

      const migrationPath = path.join(migrationsDir, file);
      const migrationSQL = fs.readFileSync(migrationPath, "utf8");

      // Run migration in a transaction
      await client.query("BEGIN");

      try {
        await client.query(migrationSQL);
        await client.query(
          "INSERT INTO schema_migrations (filename) VALUES ($1)",
          [file]
        );
        await client.query("COMMIT");
        console.log(`✓ Migration ${file} completed successfully`);
      } catch (error) {
        await client.query("ROLLBACK");
        console.error(`✗ Migration ${file} failed:`, error.message);
        throw error;
      }
    }

    console.log("All migrations completed successfully!");
  } catch (error) {
    console.error("Migration error:", error);
    throw error;
  } finally {
    if (client) {
      client.release();
    }
  }
}

// Run migrations if this file is executed directly
if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log("Migrations finished");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Migration failed:", error);
      process.exit(1);
    });
}

module.exports = runMigrations;
