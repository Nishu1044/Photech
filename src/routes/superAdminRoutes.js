// routes/superAdminRoutes.js
const express = require("express");
const router = express.Router();
const { createSuperAdmin } = require("../controllers/adminController");

// Only for initial setup (no protect middleware)
router.post("/create-super-admin", createSuperAdmin);

module.exports = router;
