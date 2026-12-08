require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const path = require("path");
const authRoutes = require("./modules/auth/auth.routes");
const reportRoutes = require("./modules/reports/report.routes");
const categoryRoutes = require("./modules/categories/category.routes");
const adminRoutes = require("./modules/admin/admin.routes");
const { errorHandler } = require("./middlewares/errorHandler");
const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN?.split(",") || "http://localhost:5173",
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use(
  "/uploads",
  express.static(path.resolve(process.env.UPLOAD_DIR || "uploads")),
);
app.use(
  "/api/auth",
  rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }),
  authRoutes,
);
app.use("/api/reports", reportRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/admin", adminRoutes);
const frontendPath = path.resolve(__dirname, "../../../frontend/dist");

app.use(express.static(frontendPath));

app.get(/.*/, (req, res, next) => {
  if (req.path.startsWith("/api") || req.path.startsWith("/socket.io")) {
    return next();
  }

  res.sendFile(path.join(frontendPath, "index.html"));
});
app.get("/api/health", async (req, res) =>
  res.json({
    status: "ok",
    service: "localfix-api",
    timestamp: new Date().toISOString(),
  }),
);
app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use(errorHandler);
module.exports = app;
