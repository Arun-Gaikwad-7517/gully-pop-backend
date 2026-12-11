
import express from "express";

import { getDashboardStats } from "../controllers/statisticsController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Only authenticated admins can access dashboard statistics
router.get("/", protectAdmin, getDashboardStats);

export default router;
