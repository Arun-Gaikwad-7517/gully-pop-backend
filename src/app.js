
import express from "express";
import cors from "cors";

import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import statisticsRoutes from "./routes/statisticsRoutes.js";
import orderAdminRoutes from "./routes/orderAdminRoutes.js";

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "GULLY POP API is running",
  });
});

app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin/statistics", statisticsRoutes);
app.use("/api/admin/orders", orderAdminRoutes);

export default app;
