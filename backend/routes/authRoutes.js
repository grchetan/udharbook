// authRoutes.js
const express = require('express');
const router = express.Router();
const { signup, login, getMe, updateSettings } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/settings', protect, updateSettings);

module.exports = router;
