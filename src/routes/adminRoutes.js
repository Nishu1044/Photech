const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { createAdmin, createUser } = require("../controllers/adminController");

// Only SUPER_ADMIN can create Admin
router.post("/create-admin", protect, authorize("SUPER_ADMIN"), createAdmin);

// SUPER_ADMIN or ADMIN can create Users
router.post("/create-user", protect, authorize("SUPER_ADMIN", "ADMIN"), createUser);

module.exports = router;
