const express = require('express');
const {
  register,
  login,
  logout,
  getMe,
  resetPassword,
} = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', authMiddleware, getMe);
router.put('/reset-password', authMiddleware, resetPassword);

module.exports = router;
