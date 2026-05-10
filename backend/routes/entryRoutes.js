const express = require('express');
const router = express.Router();
const {
  createEntry, getEntries, getEntry,
  updateEntry, addPayment, deleteEntry, markAsPaid
} = require('../controllers/entryController');
const { protect } = require('../middleware/authMiddleware');

// Saare routes protected hain
router.use(protect);

router.route('/')
  .get(getEntries)
  .post(createEntry);

router.route('/:id')
  .get(getEntry)
  .put(updateEntry)
  .delete(deleteEntry);

router.post('/:id/payment', addPayment);
router.put('/:id/markpaid', markAsPaid);

module.exports = router;
