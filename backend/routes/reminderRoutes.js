// reminderRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Entry = require('../models/Entry');

// Aaj ke reminders lo
router.get('/today', protect, async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 86400000);

    const reminders = await Entry.find({
      user: req.user._id,
      isDeleted: false,
      status: { $ne: 'paid' },
      dueDate: { $gte: startOfDay, $lt: endOfDay },
      reminderEnabled: true
    });

    res.json({ success: true, reminders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Reminders load nahi hue' });
  }
});

// Overdue reminders
router.get('/overdue', protect, async (req, res) => {
  try {
    const overdue = await Entry.find({
      user: req.user._id,
      isDeleted: false,
      status: { $ne: 'paid' },
      dueDate: { $lt: new Date() }
    }).sort('dueDate');

    res.json({ success: true, overdue });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error aaya' });
  }
});

module.exports = router;
