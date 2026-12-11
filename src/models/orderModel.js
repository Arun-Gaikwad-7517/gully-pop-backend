
import db from "../config/db.js";

// CREATE ORDER
export const createOrder = async ({
  customer_name,
  phone,
  items,
  total_amount,
}) => {
  // Validate input before starting transaction
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Order must contain at least one item.");
  }

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const primaryItem = items[0];

    const totalQuantity = items.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    // Insert main order
    const orderResult = await client.query(
      `INSERT INTO orders
       (customer_name, phone, flavour, quantity, total_amount, status)
       VALUES ($1, $2, $3, $4, $5, 'New')
       RETURNING id`,
      [
        customer_name,
        phone,
        primaryItem.flavour,
        totalQuantity,
        total_amount,
      ]
    );

    const orderId = orderResult.rows[0].id;

    // Insert individual order items
    for (const item of items) {
      await client.query(
        `INSERT INTO order_items
         (order_id, flavour, quantity, unit_price, line_total)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          orderId,
          item.flavour,
          item.quantity,
          49,
          item.quantity * 49,
        ]
      );
    }

    await client.query("COMMIT");

    return {
      insertId: orderId,
      customer_name,
      items,
    };

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};


// GET ALL ORDERS
export const getAllOrders = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
  startDate = "",
  endDate = "",
}) => {
  const conditions = [];
  const values = [];

  const addCondition = (condition, value) => {
    values.push(value);
    conditions.push(condition.replace("?", `$${values.length}`));
  };

  if (search) {
    values.push(`%${search}%`);
    const index = values.length;

    conditions.push(
      `(o.customer_name ILIKE $${index}
        OR o.phone ILIKE $${index}
        OR CAST(o.id AS TEXT) ILIKE $${index}
        OR oi.flavour ILIKE $${index})`
    );
  }

  if (status) {
    addCondition("o.status = ?", status);
  }

  if (startDate) {
    addCondition("o.created_at::date >= ?::date", startDate);
  }

  if (endDate) {
    addCondition("o.created_at::date <= ?::date", endDate);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const countResult = await db.query(
    `SELECT COUNT(DISTINCT o.id) AS total
     FROM orders o
     LEFT JOIN order_items oi ON o.id = oi.order_id
     ${whereClause}`,
    values
  );

  const totalOrders = Number(countResult.rows[0].total);

  const offset = (page - 1) * limit;

  const paginationValues = [...values, limit, offset];
  const limitIndex = values.length + 1;
  const offsetIndex = values.length + 2;

  const result = await db.query(
    `SELECT
       o.id AS id,
       o.customer_name AS "customerName",
       o.phone AS phone,
       o.flavour AS flavour,
       o.quantity AS quantity,
       o.total_amount AS "totalAmount",
       o.status AS status,
       o.created_at AS "createdAt",
       COALESCE(
         json_agg(
           json_build_object(
             'flavour', oi.flavour,
             'quantity', oi.quantity,
             'unit_price', oi.unit_price,
             'line_total', oi.line_total
           )
         ) FILTER (WHERE oi.id IS NOT NULL),
         '[]'
       ) AS items
     FROM orders o
     LEFT JOIN order_items oi ON o.id = oi.order_id
     ${whereClause}
     GROUP BY o.id
     ORDER BY o.created_at DESC
     LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
    paginationValues
  );

  return {
    orders: result.rows,
    totalOrders,
    totalPages: Math.ceil(totalOrders / limit),
    currentPage: page,
  };
};


// UPDATE ORDER STATUS
export const updateOrderStatus = async (id, status) => {
  const result = await db.query(
    `UPDATE orders
     SET status = $1
     WHERE id = $2
     RETURNING id, status`,
    [status, id]
  );

  return result.rows[0] || null;
};
