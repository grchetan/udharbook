// =============================================
// Entry Controller - Udhar Entries ke CRUD
// =============================================

const Entry = require('../models/Entry');
const Contact = require('../models/Contact');

// =============================================
// @desc    Naya entry banao
// @route   POST /api/entries
// @access  Private
// =============================================
const createEntry = async (req, res) => {
  try {
    const {
      personName, contactNumber, principalAmount,
      interestType, interestValue, description,
      givenDate, dueDate, dueTime, reminderEnabled,
      customReminderTime
    } = req.body;

    // Total payable amount calculate karo
    let totalPayableAmount = parseFloat(principalAmount);
    
    if (interestType === 'flat' && interestValue) {
      totalPayableAmount += parseFloat(interestValue);
    } else if (interestType === 'percentage' && interestValue) {
      totalPayableAmount += (principalAmount * interestValue) / 100;
    }

    const entry = await Entry.create({
      user: req.user._id,
      personName,
      contactNumber,
      principalAmount: parseFloat(principalAmount),
      interestType: interestType || 'none',
      interestValue: parseFloat(interestValue) || 0,
      totalPayableAmount,
      description,
      givenDate: givenDate || new Date(),
      dueDate,
      dueTime: dueTime || '10:00',
      reminderEnabled: reminderEnabled !== false,
      customReminderTime
    });

    // Contact usage count update karo agar contact exist karta hai
    if (contactNumber) {
      await Contact.findOneAndUpdate(
        { user: req.user._id, phone: contactNumber },
        { $inc: { usageCount: 1 } }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Entry successfully bani!',
      entry
    });

  } catch (error) {
    console.error('Create Entry Error:', error);
    res.status(500).json({
      success: false,
      message: 'Entry banane mein error aaya',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// =============================================
// @desc    Saari entries lo (with filters)
// @route   GET /api/entries
// @access  Private
// =============================================
const getEntries = async (req, res) => {
  try {
    const { status, search, sort = '-createdAt', page = 1, limit = 20 } = req.query;
    
    // Filter build karo
    let filter = { user: req.user._id, isDeleted: false };
    
    // Status filter
    if (status === 'overdue') {
      filter.status = { $ne: 'paid' };
      filter.dueDate = { $lt: new Date() };
    } else if (status && status !== 'all') {
      filter.status = status;
    }
    
    // Search filter
    if (search) {
      filter.$or = [
        { personName: { $regex: search, $options: 'i' } },
        { contactNumber: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [entries, total] = await Promise.all([
      Entry.find(filter).sort(sort).skip(skip).limit(parseInt(limit)),
      Entry.countDocuments(filter)
    ]);

    res.json({
      success: true,
      entries,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: 'Entries load karne mein error' });
  }
};

// =============================================
// @desc    Single entry lo
// @route   GET /api/entries/:id
// @access  Private
// =============================================
const getEntry = async (req, res) => {
  try {
    const entry = await Entry.findOne({
      _id: req.params.id,
      user: req.user._id,
      isDeleted: false
    });

    if (!entry) {
      return res.status(404).json({ success: false, message: 'Entry nahi mili' });
    }

    res.json({ success: true, entry });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Entry load karne mein error' });
  }
};

// =============================================
// @desc    Entry update karo
// @route   PUT /api/entries/:id
// @access  Private
// =============================================
const updateEntry = async (req, res) => {
  try {
    const entry = await Entry.findOne({ _id: req.params.id, user: req.user._id });
    
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Entry nahi mili' });
    }

    // Total recalculate karo agar amount change hua
    if (req.body.principalAmount || req.body.interestType || req.body.interestValue) {
      const principal = req.body.principalAmount || entry.principalAmount;
      const iType = req.body.interestType || entry.interestType;
      const iValue = req.body.interestValue || entry.interestValue;
      
      let total = parseFloat(principal);
      if (iType === 'flat') total += parseFloat(iValue);
      else if (iType === 'percentage') total += (principal * iValue) / 100;
      
      req.body.totalPayableAmount = total;
    }

    const updatedEntry = await Entry.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: 'Entry update ho gayi!', entry: updatedEntry });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Entry update karne mein error' });
  }
};

// =============================================
// @desc    Payment add karo
// @route   POST /api/entries/:id/payment
// @access  Private
// =============================================
const addPayment = async (req, res) => {
  try {
    const { amount, note } = req.body;
    
    const entry = await Entry.findOne({ _id: req.params.id, user: req.user._id });
    
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Entry nahi mili' });
    }

    const paymentAmount = parseFloat(amount);
    const newPaidAmount = entry.paidAmount + paymentAmount;

    // Status update karo
    let newStatus = 'partial';
    if (newPaidAmount >= entry.totalPayableAmount) {
      newStatus = 'paid';
    }

    entry.paymentHistory.push({ amount: paymentAmount, note, date: new Date() });
    entry.paidAmount = newPaidAmount;
    entry.status = newStatus;
    if (newStatus === 'paid') entry.paidDate = new Date();

    await entry.save();

    res.json({ success: true, message: 'Payment recorded!', entry });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Payment add karne mein error' });
  }
};

// =============================================
// @desc    Entry delete karo (soft delete)
// @route   DELETE /api/entries/:id
// @access  Private
// =============================================
const deleteEntry = async (req, res) => {
  try {
    const entry = await Entry.findOne({ _id: req.params.id, user: req.user._id });
    
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Entry nahi mili' });
    }

    entry.isDeleted = true;
    await entry.save();

    res.json({ success: true, message: 'Entry delete ho gayi!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Entry delete karne mein error' });
  }
};

// =============================================
// @desc    Entry ko paid mark karo
// @route   PUT /api/entries/:id/markpaid
// @access  Private
// =============================================
const markAsPaid = async (req, res) => {
  try {
    const entry = await Entry.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { 
        status: 'paid', 
        paidAmount: 0, // Will be set below
        paidDate: new Date() 
      },
      { new: true }
    );

    if (!entry) {
      return res.status(404).json({ success: false, message: 'Entry nahi mili' });
    }

    // Full amount paid set karo
    entry.paidAmount = entry.totalPayableAmount;
    await entry.save();

    res.json({ success: true, message: 'Entry paid mark ho gayi!', entry });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error aaya' });
  }
};

module.exports = { createEntry, getEntries, getEntry, updateEntry, addPayment, deleteEntry, markAsPaid };
