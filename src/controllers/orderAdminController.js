
import {
  getAllOrders,
  updateOrderStatus,
} from "../models/orderModel.js";

// GET ALL ORDERS
export const getAdminOrders = async (req, res, next) => {
  try {
    const {
      search = "",
      status = "",
      from = "",
      to = "",
      page = "1",
      limit = "10",
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    // Validate pagination
    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid page or limit",
      });
    }

    // Validate status
    const allowedStatuses = ["New", "Packed", "Shipped"];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    // Validate date format
    const isValidDate = (date) => {
      if (!date) return true;

      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
      }

      const parsed = new Date(`${date}T00:00:00Z`);

      return !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date;
    };

    if (!isValidDate(from) || !isValidDate(to)) {
      return res.status(400).json({
        success: false,
        message: "Dates must use YYYY-MM-DD format",
      });
    }

    if (from && to && from > to) {
      return res.status(400).json({
        success: false,
        message: "Start date cannot be after end date",
      });
    }

    const result = await getAllOrders({
      search: search.trim(),
      status,
      from,
      to,
      page: pageNumber,
      limit: limitNumber,
    });

    return res.status(200).json({
      success: true,
      orders: result.orders,
      pagination: {
        currentPage: pageNumber,
        limit: limitNumber,
        totalOrders: result.totalOrders,
        totalPages: Math.ceil(result.totalOrders / limitNumber),
      },
    });

  } catch (error) {
    next(error);
  }
};

// UPDATE ORDER STATUS
export const changeOrderStatus = async (req, res, next) => {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    // Validate order ID
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    // Allowed statuses
    const allowedStatuses = ["New", "Packed", "Shipped"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be New, Packed or Shipped",
      });
    }

    const updatedOrder = await updateOrderStatus(orderId, status);

    if (!updatedOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order: updatedOrder,
    });

  } catch (error) {
    next(error);
  }
};
