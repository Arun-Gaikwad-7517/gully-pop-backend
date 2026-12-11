
import db from "../config/db.js";

// TOTAL ORDERS
export const getTotalOrders = async () => {
  const result = await db.query(
    `SELECT COUNT(*) AS "totalOrders" FROM orders`
  );

  return Number(result.rows[0].totalOrders);
};


// ORDERS TODAY
export const getOrdersToday = async () => {
  const result = await db.query(
    `SELECT COUNT(*) AS "ordersToday"
     FROM orders
     WHERE created_at::date = CURRENT_DATE`
  );

  return Number(result.rows[0].ordersToday);
};


// BEST SELLING FLAVOUR
export const getBestSellingFlavour = async () => {
  const result = await db.query(
    `SELECT
       flavour,
       SUM(quantity) AS "totalSold"
     FROM order_items
     GROUP BY flavour
     ORDER BY "totalSold" DESC
     LIMIT 1`
  );

  if (!result.rows.length) {
    return null;
  }

  return {
    flavour: result.rows[0].flavour,
    totalSold: Number(result.rows[0].totalSold),
  };
};
