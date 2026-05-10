// =============================================
// Entry Model - Udhar Entries ke liye
// =============================================

const mongoose = require('mongoose');

// Payment installment schema
const paymentSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  note: { type: String, trim: true }
});

const entrySchema = new mongoose.Schema({
  // Kaun sa user ka entry hai
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Person info
  personName: {
    type: String,
    required: [true, 'Person ka naam zaroori hai'],
    trim: true
  },
  
  contactNumber: {
    type: String,
    trim: true
  },

  // Amount details
  principalAmount: {
    type: Number,
    required: [true, 'Amount zaroori hai'],
    min: [1, 'Amount 0 se zyada hona chahiye']
  },
  
  interestType: {
    type: String,
    enum: ['none', 'flat', 'percentage'],
    default: 'none'
  },
  
  interestValue: {
    type: Number,
    default: 0
  },
  
  totalPayableAmount: {
    type: Number,
    required: true
  },

  // Payment tracking
  paidAmount: {
    type: Number,
    default: 0
  },
  
  paymentHistory: [paymentSchema],

  // Description
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description 500 characters se zyada nahi']
  },

  // Dates
  givenDate: {
    type: Date,
    required: [true, 'Dene ki date zaroori hai'],
    default: Date.now
  },
  
  dueDate: {
    type: Date,
    required: [true, 'Due date zaroori hai']
  },
  
  dueTime: {
    type: String, // "HH:MM" format mein
    default: '10:00'
  },

  // Reminder settings
  reminderEnabled: {
    type: Boolean,
    default: true
  },
  
  customReminderTime: {
    type: String // "HH:MM" format
  },
  
  reminderSent: {
    type: Boolean,
    default: false
  },
  
  lastReminderSent: {
    type: Date
  },

  // Status
  status: {
    type: String,
    enum: ['unpaid', 'partial', 'paid'],
    default: 'unpaid'
  },
  
  paidDate: {
    type: Date
  },

  // Soft delete ke liye
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// =============================================
// VIRTUAL FIELDS
// =============================================

// Remaining amount calculate karo
entrySchema.virtual('remainingAmount').get(function() {
  return this.totalPayableAmount - this.paidAmount;
});

// Overdue check karo
entrySchema.virtual('isOverdue').get(function() {
  if (this.status === 'paid') return false;
  return new Date() > new Date(this.dueDate);
});

// Virtual fields JSON mein include karo
entrySchema.set('toJSON', { virtuals: true });
entrySchema.set('toObject', { virtuals: true });

// =============================================
// INDEXES FOR FAST SEARCH
// =============================================
entrySchema.index({ user: 1, status: 1 });
entrySchema.index({ user: 1, dueDate: 1 });
entrySchema.index({ user: 1, personName: 'text' });

module.exports = mongoose.model('Entry', entrySchema);
