
import db from "./src/config/db.js";

async function testConnection() {
  try {
    const result = await db.query(`
      SELECT
        NOW() AS current_time,
        current_database() AS database_name
    `);

    console.log("Supabase PostgreSQL connected!");
    console.log(result.rows);
  } catch (error) {
    console.error("Database connection failed:");
    console.error(error.message);
  } finally {
    await db.end();
  }
}

testConnection();