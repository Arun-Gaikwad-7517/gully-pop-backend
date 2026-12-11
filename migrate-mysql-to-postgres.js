
import dotenv from "dotenv";
import mysql from "mysql2/promise";
import pg from "pg";

dotenv.config();

const { Pool } = pg;

const mysqlConnection = await mysql.createConnection({
  host: process.env.LOCAL_DB_HOST,
  port: Number(process.env.LOCAL_DB_PORT || 3306),
  user: process.env.LOCAL_DB_USER,
  password: process.env.LOCAL_DB_PASSWORD,
  database: process.env.LOCAL_DB_NAME,
});

const postgresPool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 1,
  ssl: { rejectUnauthorized: false },
});

async function migrate() {
  const client = await postgresPool.connect();

  try {
    console.log("Connected to both databases.");

    // Read all existing MySQL records
    const [admins] = await mysqlConnection.query(
      "SELECT * FROM admins ORDER BY id"
    );

    const [orders] = await mysqlConnection.query(
      "SELECT * FROM orders ORDER BY id"
    );

    const [orderItems] = await mysqlConnection.query(
      "SELECT * FROM order_items ORDER BY id"
    );

    console.log("Local MySQL records:");
    console.log({
      admins: admins.length,
      orders: orders.length,
      orderItems: orderItems.length,
    });

    await client.query("BEGIN");

    // Avoid duplicate records if migration is accidentally repeated.
    const existing = await client.query(`
      SELECT
        (SELECT COUNT(*) FROM admins) AS admins,
        (SELECT COUNT(*) FROM orders) AS orders,
        (SELECT COUNT(*) FROM order_items) AS order_items
    `);

    const counts = existing.rows[0];

    if (
      Number(counts.admins) > 0 ||
      Number(counts.orders) > 0 ||
      Number(counts.order_items) > 0
    ) {
      throw new Error(
        "Supabase tables are not empty. Migration stopped to prevent duplicates."
      );
    }

    // Migrate admins
    for (const admin of admins) {
      await client.query(
        `INSERT INTO admins
         (id, name, email, password, created_at)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          admin.id,
          admin.name,
          admin.email,
          admin.password,
          admin.created_at,
        ]
      );
    }

    // Migrate orders
    for (const order of orders) {
      await client.query(
        `INSERT INTO orders
         (id, customer_name, phone, flavour, quantity,
          total_amount, status, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          order.id,
          order.customer_name,
          order.phone,
          order.flavour,
          order.quantity,
          order.total_amount,
          order.status,
          order.created_at,
        ]
      );
    }

    // Migrate order items
    for (const item of orderItems) {
      await client.query(
        `INSERT INTO order_items
         (id, order_id, flavour, quantity, unit_price, line_total)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          item.id,
          item.order_id,
          item.flavour,
          item.quantity,
          item.unit_price,
          item.line_total,
        ]
      );
    }

    // Reset identity sequences so future IDs don't conflict.
    for (const table of ["admins", "orders", "order_items"]) {
      await client.query(`
        SELECT setval(
          pg_get_serial_sequence('${table}', 'id'),
          COALESCE((SELECT MAX(id) FROM ${table}), 1),
          EXISTS (SELECT 1 FROM ${table})
        )
      `);
    }

    await client.query("COMMIT");

    console.log("\nMigration completed successfully!");
    console.log({
      adminsMigrated: admins.length,
      ordersMigrated: orders.length,
      orderItemsMigrated: orderItems.length,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("\nMigration failed:");
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await mysqlConnection.end();
    await postgresPool.end();
  }
}

migrate();
