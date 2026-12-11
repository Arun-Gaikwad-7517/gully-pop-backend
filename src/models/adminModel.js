
import db from "../config/db.js";

export const findAdminByEmail = async (email) => {
  const result = await db.query(
    "SELECT * FROM admins WHERE email = $1",
    [email]
  );

  return result.rows[0] || null;
};

export const findAdminById = async (id) => {
  const result = await db.query(
    `SELECT id, name, email, created_at
     FROM admins
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] || null;
};

export const createAdmin = async (name, email, password) => {
  const result = await db.query(
    `INSERT INTO admins (name, email, password)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [name, email, password]
  );

  return result.rows[0].id;
};
