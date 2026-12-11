
import express from "express";

import {
  getAdminOrders,
  changeOrderStatus,
} from "../controllers/orderAdminController.js";

import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all customer orders
router.get("/", protectAdmin, getAdminOrders);

// Update a particular order's status
router.patch("/:id/status", protectAdmin, changeOrderStatus);

export default router;
