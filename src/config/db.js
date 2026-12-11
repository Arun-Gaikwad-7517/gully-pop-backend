
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const db = new Pool({
  connectionString: process.env.DATABASE_URL,

  // Supabase transaction pooler
  max: 1,

  // Require encrypted database connections
  ssl: {
    rejectUnauthorized: false,
  },
});

export default db;