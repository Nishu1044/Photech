const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");

// Initialize app
const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import routes
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const superAdminRoutes = require("./routes/superAdminRoutes");

// Mount routes
app.use("/api/auth", authRoutes); // Auth routes
app.use("/api/admin", superAdminRoutes); // Super Admin creation (first-time setup)
app.use("/api/admin", adminRoutes); // Admin/User routes (protected)

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "🚀 CRM API is running!",
    version: "1.0.0",
    status: "success",
    endpoints: {
      auth: "/api/auth",
      admin: "/api/admin",
    },
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: "Route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    status: "error",
    message: err.message || "Something went wrong!",
  });
});

module.exports = app;
