const express = require('express');
const router = express.Router();
const { 
  adminLogin, 
  userLogin, 
  changePassword,
  getMe 
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/auth/admin/login
// @desc    Admin login with email and password
// @access  Public
router.post('/admin/login', adminLogin);

// @route   POST /api/auth/user/login
// @desc    User login with userId and password
// @access  Public
router.post('/user/login', userLogin);

// @route   POST /api/auth/change-password
// @desc    Change password (first login or reset)
// @access  Private (must be logged in)
router.post('/change-password', protect, changePassword);

// @route   GET /api/auth/me
// @desc    Get current logged in user profile
// @access  Private (must be logged in)
router.get('/me', protect, getMe);

module.exports = router;